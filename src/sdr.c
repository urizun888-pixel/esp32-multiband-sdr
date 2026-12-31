// SPDX-License-Identifier: GPL-3.0-only
/*
 * Host program: options, keyboard and main loop.
 *
 * Tunes the Wi-Fi receiver of the ESP32-C6 over USB, demodulates AM, FM, NFM,
 * USB, LSB and CW, and outputs 48 kHz audio. Built and started by ./run.
 *
 * The main loop applies settings from the web page and the keyboard, reads
 * samples from the board and generates audio. The web server, the rtl_tcp
 * server and the audio device run in separate threads.
 */
#include <math.h>
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <termios.h>
#include <unistd.h>

#include "adsb.h"
#include "audio.h"
#include "board.h"
#include "decoders.h"
#include "demod.h"
#include "netscan.h"
#include "packets.h"
#include "record.h"
#include "rtl_tcp.h"
#include "util.h"
#include "voice.h"
#include "web.h"

#define GAIN_MAX 79
#define CRYSTAL_MHZ 2440 /* harmonic of the 40 MHz crystal, constant carrier */
#define CW_TONE_KHZ .7

/* The board is considered disconnected after more consecutive read timeouts. */
#define SILENT_MAX 15
#define DISCONNECTED "\nboard disconnected\n"

/**
 * struct options - command line options
 * @mhz: initial frequency, MHz, 0: not given
 * @mode: AM ... CW, -1: not given
 * @web: serve the web page
 * @adsb: ADS-B in the terminal
 * @seconds: run time, s, 0: unlimited
 * @port: USB port, NULL: detect
 * @wav: write audio to this WAV file instead of the audio device, "-": stdout
 * @record: write raw I/Q samples to this file
 * @play: decode this recording, without a board
 * @web_port: TCP port of the web page
 * @rtl_port: TCP port of the rtl_tcp server
 * @everyone: accept connections from the network
 */
struct options {
	double mhz;
	int mode;
	bool web;
	bool adsb;
	double seconds;
	const char *port;
	const char *wav;
	const char *record;
	const char *play;
	int web_port;
	int rtl_port;
	bool everyone;
};

/**
 * struct radio - state of the main loop
 * @khz: tuned frequency, kHz
 * @ppm: crystal error, ppm, positive: frequency too high
 * @gain: gain index, 0 to GAIN_MAX, -1: automatic
 * @step: tuning step of the arrow keys, index into steps_khz
 * @start: start time of the loop, s, see seconds_now()
 * @searched: time of the last search for the board, s after @start, -1: none
 * @told: time of the last publish(), s after @start
 * @shown: time of the last terminal update, s after @start
 * @silent: consecutive read timeouts
 * @gone: terminated because the board was disconnected
 * @expect: expected sample count of the next frame, 0: unknown
 * @missing: samples lost in transfer
 * @load_max: maximum CPU load of the board, percent
 * @wav: output file, or NULL
 * @written: number of samples written to @wav
 */
struct radio {
	double khz;
	double ppm;
	int gain;
	int step;
	double start;
	double searched;
	double told;
	double shown;
	int silent;
	bool gone;
	uint32_t expect;
	uint32_t missing;
	int load_max;
	FILE *wav;
	uint32_t written;
};

static const double steps_khz[] = { .01, .1, 1, 5, 12.5, 100, 1000, 5000 };

static struct options opt = {
	.mode = -1,
	.web_port = 8073,
	.rtl_port = 1234,
};

static struct radio radio = {
	.gain = -1,
	.step = 3,
	.searched = -1,
	.told = -1,
};

atomic_bool quit;

static struct termios terminal_before;
static bool have_keys;

/*
 * Tuning
 */

/* Frequency to request from the board in order to receive @radio.khz, kHz. */
static double corrected_dial(void)
{
	double khz = radio.khz;

	/* CW: a carrier at the tuned frequency yields a tone of 700 Hz. */
	if (demod.mode == CW)
		khz -= CW_TONE_KHZ;
	return khz * (1 - radio.ppm / 1e6);
}

/* Center frequency of the received samples, corrected for @radio.ppm, kHz. */
static double true_center(void)
{
	if (board.silent)
		return radio.khz;
	return board.center / (1 - radio.ppm / 1e6);
}

static void tune(void)
{
	board_tune(corrected_dial(), radio.gain);
}

/* Repeat the current operation with the present settings. */
static void restart(void)
{
	if (sweep.on)
		sweep_start(radio.gain, radio.ppm);
	else if (board.job)
		job_start(radio.khz, radio.gain);
	else
		tune();
}

/*
 * Web page
 */

/* Return: the settings in use. */
static struct settings current_settings(void)
{
	return (struct settings){
		.khz = radio.khz,
		.mode = demod.mode,
		.gain = radio.gain,
		.vol = lround(audio.volume * 100),
		.sql = demod.squelch > SQUELCH_OFF,
		.scan = sweep.on,
		.from = sweep.from,
		.to = sweep.to,
		.looks = sweep.looks,
		.zoom = lrint(sweep.zoom),
		.fine = sweep.fine,
		.mute = audio.muted,
		.width = demod.width,
		.job = board.job,
		.offset = lrint(board.offset),
		.hold = board.hold,
		.dc = board.dc_off,
	};
}

/* Apply settings that do not affect the board. */
static void apply_sound(const struct settings *s, unsigned int changed)
{
	const struct width_limits *limits;

	if (changed & SET_MODE && s->mode != demod.mode)
		demod_set_mode(s->mode);
	if (changed & SET_WIDTH) {
		limits = &width_limits[demod.mode];
		demod_set_width(clamp(s->width, limits->min, limits->max));
	}
	if (changed & SET_VOL)
		audio.volume = s->vol / 100.f;
	if (changed & SET_SQL)
		demod_set_squelch(s->sql);
	if (changed & SET_MUTE)
		audio.muted = s->mute;
}

/* Apply settings that affect the board, see order_board(). */
static void apply_tuning(const struct settings *s, unsigned int changed)
{
	if (changed & SET_KHZ)
		radio.khz = s->khz;
	if (changed & SET_GAIN)
		radio.gain = s->gain;
	if (changed & SET_PPM)
		radio.ppm = web.ppm;
	if (changed & SET_OFFSET) {
		board.offset = s->offset;
		/* Moves the LO even if @board.hold is set. */
		board_retune();
	}
	if (changed & SET_HOLD)
		board.hold = s->hold;
	if (changed & SET_DC) {
		board.dc_off = s->dc;
		board_restart_dc();
	}
	if (changed & SET_SCAN) {
		sweep.on = s->scan;
		sweep.from = s->from;
		sweep.to = s->to;
		sweep.looks = s->looks;
		sweep.zoom = s->zoom;
		sweep.fine = s->fine;
	}
	if (changed & SET_JOB) {
		if (s->job > JOB_AIR && board.job <= JOB_AIR)
			netscan_forget_levels();
		board.job = s->job;
	}
}

/* Send the commands required by the changed settings. */
static void order_board(unsigned int changed)
{
	const unsigned int tuning = SET_KHZ | SET_MODE | SET_GAIN | SET_PPM |
				    SET_OFFSET;

	if (sweep.on) {
		if (changed & (SET_SCAN | SET_GAIN))
			sweep_start(radio.gain, radio.ppm);
	} else if (board.job) {
		if (changed & SET_JOB ||
		    (changed & tuning &&
		     (board.job == JOB_AIR || board.job == JOB_FRAMES)))
			job_start(radio.khz, radio.gain);
		else if (board.job > JOB_AIR && board.job != JOB_FRAMES &&
			 netscan_due(seconds_now()))
			job_next();
	} else if (changed & (tuning | SET_SCAN | SET_JOB)) {
		tune();
	}
}

/* Copy the current state to @web. */
static void publish(void)
{
	web.set = current_settings();
	web.board = board.fd >= 0;
	web.db = demod_level();
	web.lost = radio.missing;
	web.hop = sweep.mhz;
	web.zoomed = sweep.center / (1 - radio.ppm / 1e6);
	web.silent = board.silent;
	web.pieces = board.pieces;
	web.tcp = rtl_connected;
	if (board_tuned())
		web.center = true_center();
	if (board.job == JOB_AIR) {
		web.cpu = adsb_status.load;
		web.gaps = adsb_status.gaps;
		web.lost = adsb_status.lost;
	}
	if (sweep.on) {
		web.sweeps = sweep.count;
		memcpy(web.wide, sweep.level, sizeof(web.wide));
	}
}

static void serve_page(double now)
{
	unsigned int changed;

	pthread_mutex_lock(&web_lock);
	changed = web.changed;
	web.changed = 0;
	apply_sound(&web.set, changed);
	apply_tuning(&web.set, changed);
	order_board(changed);
	/* Update interval: 20 ms during a sweep, otherwise 50 ms. */
	if (changed || now - radio.told > (sweep.on ? .02 : .05)) {
		radio.told = now;
		publish();
	}
	pthread_mutex_unlock(&web_lock);
}

/* The web page also runs without a board, the search is repeated every 1 s. */
static void look_for_board(void)
{
	if (board_find(opt.port, corrected_dial(), radio.gain)) {
		radio.expect = 0;
		radio.silent = 0;
		if (sweep.on || board.job)
			restart();
	}
	radio.searched = seconds_now() - radio.start;
}

static void open_browser(void)
{
#ifdef __APPLE__
	char cmd[80];

	snprintf(cmd, sizeof(cmd), "open http://localhost:%d", opt.web_port);
	if (system(cmd))
		fputs("cannot open the browser, open the URL manually\n", stderr);
#endif
}

static bool page_start(void)
{
	web.set = current_settings();
	web.center = radio.khz;
	if (!web_start(opt.web_port, opt.everyone))
		return false;
	rtl_start(opt.rtl_port, opt.everyone);
	fprintf(stderr, "http://localhost:%d\n", opt.web_port);
	open_browser();
	return true;
}

/*
 * Keyboard
 */

/* Set the terminal to unbuffered, non-blocking input without echo. */
static void keys_start(void)
{
	struct termios t;

	if (!isatty(0) || tcgetattr(0, &terminal_before))
		return;
	t = terminal_before;
	t.c_lflag &= ~(ICANON | ECHO);
	t.c_cc[VMIN] = 0;
	t.c_cc[VTIME] = 0;
	have_keys = !tcsetattr(0, TCSANOW, &t);
}

/* @arrow: final byte of the escape sequence, A to D: up, down, right, left. */
static void arrow_key(char arrow)
{
	double khz = radio.khz;

	switch (arrow) {
	case 'A':
		if (radio.step < (int)ARRAY_SIZE(steps_khz) - 1)
			radio.step++;
		break;
	case 'B':
		if (radio.step > 0)
			radio.step--;
		break;
	case 'C':
		khz += steps_khz[radio.step];
		break;
	case 'D':
		khz -= steps_khz[radio.step];
		break;
	}
	if (in_range(khz))
		radio.khz = khz;
}

static void letter_key(char key)
{
	static const char mode_keys[MODES + 1] = "afnulc";
	const char *mode = key ? strchr(mode_keys, key) : NULL;

	if (mode) {
		demod_set_mode(mode - mode_keys);
		return;
	}
	switch (key) {
	case 'q':
		quit = true;
		break;
	case '+':
	case '=':
		audio.volume = fminf(2, audio.volume * 1.25f);
		break;
	case '-':
		audio.volume *= .8f;
		break;
	case 'm':
		audio.muted = !audio.muted;
		break;
	case ']':
		if (radio.gain < GAIN_MAX)
			radio.gain++;
		break;
	case '[':
		if (radio.gain > 0)
			radio.gain--;
		break;
	case 's':
		demod_set_squelch(demod.squelch <= SQUELCH_OFF);
		break;
	}
}

static void read_keys(void)
{
	char k[8];
	ssize_t n;

	if (!have_keys)
		return;
	n = read(0, k, sizeof(k));
	if (n <= 0)
		return;
	if (n >= 3 && k[0] == '\033')
		arrow_key(k[2]);
	else
		letter_key(k[0]);
	restart();
}

/*
 * Samples
 */

/* Handle a read timeout. Return: false if the program should end. */
static bool board_silent(void)
{
	if (board.fd < 0 || ++radio.silent <= SILENT_MAX)
		return true;
	fputs(DISCONNECTED, stderr);
	if (!opt.web) {
		radio.gone = true;
		return false;
	}
	board_close();
	return true;
}

static void count_lost(const struct frame *f)
{
	const uint32_t jump = f->count - radio.expect;

	/* A jump of 1 s or more is a restart of the board, not a loss. */
	if (board.settling)
		board.settling--;
	else if (radio.expect && jump < FS)
		radio.missing += jump;
	radio.expect = f->count + FRAME;
}

/* Determine the SNR of the packets logged since index @from. */
static void measure_packets(unsigned int from, double center)
{
	struct packet_entry *p;
	double half;

	for (; from != packet_log.n; from++) {
		p = &packet_log.list[from % PACKETS];
		half = fmax(6, (p->dev + p->baud / 2.) / 1e3);
		p->snr = spectrum_snr(p->khz - center, half);
	}
}

/* Pass samples to the spectrum, the rtl_tcp server and the decoders. */
static void feed_page(const struct frame *f)
{
	const double center = true_center();
	unsigned int packets;

	spectrum_feed(f->iq, FRAME);
	rtl_feed(f->iq, FRAME, radio.khz - center, board.silent);

	pthread_mutex_lock(&web_lock);
	web.cpu = f->load;
	web.gaps = f->gaps;
	web.gain_used = f->gain & 127;
	packets = packet_log.n;
	if (!board.silent && !board.settling)
		decoders_feed(f->iq, FRAME, center, radio.khz);
	measure_packets(packets, center);
	pthread_mutex_unlock(&web_lock);
}

static void make_sound(const struct frame *f)
{
	int16_t s;
	float a;
	int i;

	for (i = 0; i < FRAME; i++) {
		if (!demod_sample(f->iq[i][0] + I * f->iq[i][1], &a))
			continue;
		/* Decoded DMR voice, if any, replaces the demodulated audio. */
		voice_sample(&a);
		if (radio.wav) {
			s = audio_to_int(a);
			fwrite(&s, sizeof(s), 1, radio.wav);
			radio.written++;
		} else {
			audio_play(a);
		}
	}
	if (!radio.wav)
		audio_follow_clock();
}

/* Status line in the terminal, updated in place. */
static void show_status(const struct frame *f)
{
	const float db = demod_level();
	const char *note = "";
	char bar[31];
	int i;

	for (i = 0; i < 30; i++)
		bar[i] = i < db / 3 ? '#' : '.';
	bar[30] = 0;
	if (audio.muted)
		note = " MUTE";
	else if (demod.squelch > SQUELCH_OFF)
		note = " SQL";

	fprintf(stderr, "\r%.5f MHz %-3s %s %5.1f dB  step %g kHz  gain %d  ",
		radio.khz / 1e3, mode_names[demod.mode], bar, db,
		steps_khz[radio.step], f->gain & 127);
	fprintf(stderr, "vol %.0f%%%s  cpu %d%% gaps %d lost %u \033[K",
		audio.volume * 100, note, f->load, f->gaps, radio.missing);
}

/* Print statistics when the time given with -t has elapsed. */
static void show_summary(const struct frame *f, double now)
{
	fprintf(stderr, "\n%.1f s: board cpu %d%% (max %d%%), gaps %d, ", now,
		f->load, radio.load_max, f->gaps);
	fprintf(stderr, "lost samples %u, audio underruns %u, level %.1f dB\n",
		radio.missing, audio.holes, demod_level());
}

/* Return: false if the program should end. */
static bool take_samples(void)
{
	const struct frame *f = board_read(board.fd < 0 ? 50 : 200);
	const double now = seconds_now() - radio.start;

	if (opt.seconds && now >= opt.seconds)
		return false;
	if (board.other) {
		radio.silent = 0;
		return true;
	}
	if (!f)
		return board_silent();

	radio.silent = 0;
	count_lost(f);
	if (opt.web)
		feed_page(f);
	if (!board.silent && !board.settling)
		record_samples(f->iq, true_center(), radio.khz);
	make_sound(f);
	if (f->load > radio.load_max)
		radio.load_max = f->load;

	if (now - radio.shown > .1 && isatty(2)) {
		radio.shown = now;
		show_status(f);
	}
	if (opt.seconds && now > opt.seconds - .05) {
		show_summary(f, now);
		return false;
	}
	return true;
}

/*
 * Operating modes
 */

/* Receive ADS-B and print the aircraft to the terminal. */
static int run_adsb(void)
{
	double start, shown = 0;
	int silent = 0;

	board.job = JOB_AIR;
	job_start(radio.khz, radio.gain);
	fputs("receiving ADS-B, stop with Ctrl-C\n", stderr);
	start = seconds_now();
	while (!quit && silent < SILENT_MAX) {
		if (opt.seconds && seconds_now() - start >= opt.seconds)
			break;
		board_read(200);
		silent = board.other ? 0 : silent + 1;
		adsb_print_new();
		if (seconds_now() - shown > 1) {
			shown = seconds_now();
			adsb_print_status();
		}
	}
	fputc('\n', stderr);
	if (silent >= SILENT_MAX) {
		fputs(DISCONNECTED, stderr);
		return 1;
	}
	return 0;
}

static bool wav_start(void)
{
	const bool pipe = !strcmp(opt.wav, "-");

	radio.wav = pipe ? stdout : fopen(opt.wav, "wb");
	if (!radio.wav) {
		perror(opt.wav);
		return false;
	}
	/* The header of a pipe cannot be updated later: use a large length. */
	wav_header(radio.wav, pipe ? 0x3fffffff : 0);
	return true;
}

/* Update the length in the header and close the file. */
static void wav_finish(void)
{
	if (!radio.wav || radio.wav == stdout)
		return;
	rewind(radio.wav);
	wav_header(radio.wav, radio.written);
	fclose(radio.wav);
	fprintf(stderr, "wrote %s, %.1f s\n", opt.wav,
		(double)radio.written / AUDIO);
}

static int run_radio(void)
{
	double now;

	if (opt.record && !record_start(opt.record))
		return 1;
	if (opt.wav) {
		if (!wav_start())
			return 1;
	} else if (!audio_start()) {
		fputs("audio output not available, use -w\n", stderr);
		return 1;
	}
	keys_start();
	radio.start = seconds_now();
	if (opt.web && !page_start())
		return 1;

	while (!quit) {
		if (opt.web) {
			now = seconds_now() - radio.start;
			serve_page(now);
			if (board.fd < 0 &&
			    (radio.searched < 0 || now - radio.searched > 1)) {
				look_for_board();
				continue;
			}
		}
		read_keys();
		if (!take_samples())
			break;
	}
	wav_finish();
	record_finish();
	fputc('\n', stderr);
	return radio.gone;
}

static int run_tests(void)
{
	int bad = demod_test();

	bad += adsb_test();
	bad += decoders_test();
	puts(bad ? "FAILED" : "all passed");
	return bad != 0;
}

/*
 * Startup and exit
 */

static void on_signal(int number)
{
	quit = true;
}

static void clean_up(void)
{
	if (have_keys)
		tcsetattr(0, TCSANOW, &terminal_before);
	board_stop();
}

static int print_usage(void)
{
	fputs("usage: ./run [options] web [MHZ] [MODE]   user interface in the browser\n"
	      "       ./run [options] MHZ [MODE]         terminal only\n"
	      "       ./run [options] adsb               ADS-B at 1090 MHz, experimental\n"
	      "       ./run --test                       self-tests, no board required\n"
	      "MODE: am, fm, nfm, usb, lsb, cw\n"
	      "MHZ:  351-363 experimental; 363-492, 1800-2934 and 4879-5367 verified;\n"
	      "      713-972, 1071-1461, 2934-4879 and 5367-7321 unverified\n"
	      "  -g N      gain index 0-79, or auto (default)\n"
	      "  -p PPM    crystal correction\n"
	      "  -o KHZ    LO offset from the tuned frequency, -45 to 45 (default 25)\n"
	      "  -D        disable the DC notch\n"
	      "  -w FILE   write audio to a WAV file, - for stdout, without audio output\n"
	      "  -r FILE   record raw I/Q samples, 25 MB per minute\n"
	      "  -R FILE   decode such a recording, no board required\n"
	      "            with -w FILE: write the DMR voice in it\n"
	      "  -t SEC    stop after this time\n"
	      "  -v PCT    volume (default 70)\n"
	      "  -d PORT   USB port (default: detected)\n"
	      "  -P N      port of the web page (default 8073)\n"
	      "  -T N      port of the rtl_tcp server (default 1234)\n"
	      "  -A        accept connections from the network, no password\n"
	      "keys: left/right tune, up/down step, a f n u l c mode, + - volume,\n"
	      "      m mute, [ ] gain, s squelch, q quit\n",
	      stderr);
	return 2;
}

/* Parse an option with a value. Return: false if the option is unknown. */
static bool take_value(char option, const char *value)
{
	switch (option) {
	case 'g':
		radio.gain = strcmp(value, "auto") ? atoi(value) : -1;
		return true;
	case 'p':
		radio.ppm = atof(value);
		return true;
	case 'o':
		board.offset = clamp(atof(value), -45, 45);
		return true;
	case 'w':
		opt.wav = value;
		return true;
	case 'r':
		opt.record = value;
		return true;
	case 'R':
		opt.play = value;
		return true;
	case 't':
		opt.seconds = atof(value);
		return true;
	case 'v':
		audio.volume = atof(value) / 100;
		return true;
	case 'd':
		opt.port = value;
		return true;
	case 'P':
		opt.web_port = atoi(value);
		return true;
	case 'T':
		opt.rtl_port = atoi(value);
		return true;
	default:
		return false;
	}
}

/* Parse a positional argument. Return: false if it is invalid. */
static bool take_word(const char *word)
{
	if (!strcmp(word, "web")) {
		opt.web = true;
	} else if (!strcmp(word, "adsb")) {
		opt.adsb = true;
		opt.mhz = ADSB_KHZ / 1e3;
	} else if (*word >= '0' && *word <= '9') {
		opt.mhz = atof(word);
	} else {
		opt.mode = mode_by_name(word);
		return opt.mode < MODES;
	}
	return true;
}

static bool take_arguments(int argc, char **argv)
{
	const char *a;
	int i;

	for (i = 1; i < argc; i++) {
		a = argv[i];
		if (!strcmp(a, "-A")) {
			opt.everyone = true;
		} else if (!strcmp(a, "-D")) {
			board.dc_off = false;
		} else if (a[0] == '-' && a[1] && !a[2]) {
			if (++i >= argc || !take_value(a[1], argv[i]))
				return false;
		} else if (!take_word(a)) {
			return false;
		}
	}
	return true;
}

static bool is_port(int port)
{
	return port >= 1 && port <= 65535;
}

/* Set defaults and check ranges. Return: false if a value is invalid. */
static bool check_options(void)
{
	if (opt.web && !opt.mhz) {
		opt.mhz = CRYSTAL_MHZ;
		if (opt.mode < 0)
			opt.mode = CW;
	}
	if (opt.mode < 0)
		opt.mode = AM;
	radio.khz = opt.mhz * 1e3;
	return in_range(radio.khz) && radio.gain >= -1 &&
	       radio.gain <= GAIN_MAX && is_port(opt.web_port) &&
	       is_port(opt.rtl_port);
}

int main(int argc, char **argv)
{
	int i;

	demod_init();
	for (i = 1; i < argc; i++) {
		if (!strcmp(argv[i], "--test"))
			return run_tests();
	}
	if (!take_arguments(argc, argv))
		return print_usage();
	if (opt.play)
		return record_play(opt.play, opt.wav);
	if (!check_options())
		return print_usage();

	demod_set_mode(opt.mode);
	signal(SIGINT, on_signal);
	signal(SIGTERM, on_signal);
	atexit(clean_up);
	if (!opt.web && !board_find(opt.port, corrected_dial(), radio.gain)) {
		fputs("no board found, check the USB connection and the firmware (./flash)\n",
		      stderr);
		return 1;
	}
	if (opt.adsb && !opt.web)
		return run_adsb();
	return run_radio();
}
