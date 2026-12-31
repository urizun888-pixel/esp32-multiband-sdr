// SPDX-License-Identifier: GPL-3.0-only
/*
 * Band plan: bands and channels as plain data, loaded by index.html.
 *
 * Frequencies are in MHz, channel steps in kHz. National regulations differ.
 *
 * Sources: IARU Region 1 VHF Handbook 10.03 (2026), Swedish frequency plan
 * PTSFS 2025:2, ITU-R M.1174 and M.1084, CEPT and FCC channel plans, satellites
 * from the list by JE9PEL (20 Dec 2026).
 */

const BANDS = [];

/**
 * band() - add a band
 * @cat: category, a key of COLORS in index.html
 * @name: name of the band
 * @from: lower band edge, MHz
 * @to: upper band edge, MHz
 * @mode: default mode. FM with a step of 12.5 or 6.25 kHz is changed to NFM
 * @step: channel spacing, kHz
 * @region: region of use
 * @note: shown in the UI. The prefix "Data." marks digital signals without
 *	audible content
 * @ch: channels, [MHz, name, mode]. The mode is optional and overrides @mode
 */
function band(cat, name, from, to, mode, step, region, note, ch = []) {
	if (mode === 'FM' && (step === 12.5 || step === 6.25))
		mode = 'NFM';
	BANDS.push({cat, name, from, to, mode, step, region, note, ch});
}

/* Round to 1 Hz: 446.10625 instead of 446.10624999. */
const round6 = mhz => +mhz.toFixed(6);

/* n numbered channels from start, step in kHz, numbers from first. */
const seq = (label, start, step, n, first = 1, mode) =>
	Array.from({length: n}, (_, i) => [round6(start + i * step / 1000),
					   label + (first + i), mode]);

/* Channels at each step from from to to, named by their frequency. */
const raster = (from, to, step) => {
	const n = Math.round((to - from) * 1000 / step) + 1;

	return Array.from({length: n}, (_, i) => {
		const f = round6(from + i * step / 1000);

		return [f, String(f)];
	});
};

/* One channel. */
const at = (...a) => a;

/* Satellites in the 70 cm band. */
const SATS_UHF = [
	[435, 'TigriSat', 'FM'],
	[435.075, 'JAMX01', 'FM'],
	[435.141, 'FRAMSAT-1', 'FM'],
	[435.175, 'JAMX01', 'FM'],
	[435.185, 'JINJUSAT-1B', 'FM'],
	[435.225, 'GO-32, TechSat-1B', 'FM'],
	[435.24, 'NIS-PQ, Qubik-5, Scorpion', 'FM'],
	[435.29, 'Monitor-3', 'FM'],
	[435.31, '1KUNS-3, IO-117, WildTrackCube-SIMBA', 'FM'],
	[435.325, 'GO-32, TechSat-1B', 'FM'],
	[435.335, 'Geoscan-4', 'FM'],
	[435.34, 'Scorpion', 'FM'],
	[435.35, 'Nightjar, Tianyi-2', 'FM'],
	[435.365, 'AstroLine-4', 'FM'],
	[435.4, 'AO-123, ASRTU-1, KOYO, UND-ROADS-1, UND-ROADS-2', 'FM'],
	[435.415, 'Polytech-Universe-3', 'FM'],
	[435.43, 'Gorizont, Horizon', 'CW'],
	[435.485, 'UTMN-2', 'FM'],
	[435.5, 'JAMX01', 'FM'],
	[
		435.525,
		'D-Star ONE iSat, D-Star ONE Sparrow, iSat, KOSEN-1 beacon, PicSat, others',
		'FM'
	],
	[435.54, 'FO-118', 'FM'],
	[435.57, 'CubeSX-HSE-2, FO-118', 'FM'],
	[
		435.6,
		'CloudCT-Precursor, FO-118, NETSAT-1, NETSAT-2, NETSAT-3, NETSAT-4, others',
		'FM'
	],
	[435.605, 'DOSAAF-85 beacon, RS-44 beacon', 'CW'],
	[435.615, 'OBZP1', 'FM'],
	[435.64, 'DOSAAF-85 transponder, RS-44 transponder', 'USB'],
	[435.65, 'FO-118', 'FM'],
	[435.67, 'SXC3-216', 'FM'],
	[435.7, 'D-Star ONE iSat, D-Star ONE Sparrow, iSat, Sparrow', 'FM'],
	[435.715, 'OBZP1', 'FM'],
	[435.725, 'HO-113, XW-3', 'FM'],
	[435.74, 'Geoscan-3', 'FM'],
	[435.75, 'GALAPAGOS-UTE-SWSU', 'FM'],
	[435.79, 'CAS-1, HO-68, Saturn, XW-1', 'CW'],
	[435.795, 'FO-29 beacon, JAS-2 beacon', 'CW'],
	[435.8, 'MESAT-1 beacon, MO-122 beacon', 'FM'],
	[435.825, 'MESAT-1 transponder, MO-122 transponder, UmKA-1', 'USB'],
	[435.83, 'InnoSat-16', 'FM'],
	[435.85, 'FO-29 transponder, JAS-2 transponder', 'USB'],
	[435.86, 'Ten-Koh2 beacon', 'CW'],
	[435.865, 'AstroLine-3', 'FM'],
	[435.88, 'IO-86, LAPAN-A2, ORARI', 'FM'],
	[435.895, 'FO-99 transponder, Ten-Koh2 transponder, Ten-Koh2', 'USB'],
	[435.9, 'AO-129, ERMINAZ-2U, FO-99 beacon', 'CW'],
	[435.925, 'Tianyi-4, Xiaoxiang-4', 'FM'],
	[435.95, 'GBSAT, INNOCUBE, NanoFF-A, NanoFF-B', 'FM'],
	[435.97, 'Geoscan-1', 'FM'],
	[436, 'SNIPE-B', 'FM'],
	[436.075, 'CSTP-1.1', 'FM'],
	[436.08, 'Monitor-4', 'FM'],
	[436.125, 'CO-128, MARMOTSat, UTMN-2', 'CW'],
	[436.15, 'CTS-SAT1, FrontierSat', 'FM'],
	[436.16, 'Geoscan-2', 'FM'],
	[436.2, 'NUSHSat-1, RTU-MIREA1', 'FM'],
	[436.21, 'AO-123, ASRTU-1', 'FM'],
	[436.235, 'NO-116', 'CW'],
	[436.27, '239Alferov', 'FM'],
	[436.3, 'HCT-Sat2, Jack-002, Jack-003, Jack-004, JACK-007', 'FM'],
	[436.325, 'MAGNARO-II-Piscis, MAGNARO-II-Tigris', 'CW'],
	[436.37, 'Shaonian-Xing', 'FM'],
	[
		436.4,
		'TEVEL2-1, TEVEL2-2, TEVEL2-3, TEVEL2-4, TEVEL2-5, TEVEL2-6, TEVEL2-7, others',
		'FM'
	],
	[436.436, 'InnoSat-3', 'FM'],
	[436.445, 'LO-87', 'FM'],
	[436.46, 'SNUGLITE-III-HANA', 'FM'],
	[
		436.5,
		'Al-Munther, BEE-1000, BEE-1012, MIMAN, SD-1_Sat, UEL-Y-Sys',
		'FM'
	],
	[436.51, 'LO-90', 'FM'],
	[436.54, 'HyperView-1G', 'FM'],
	[436.57, 'CubeSX-HSE-3', 'FM'],
	[436.65, 'Scorpion, SPIRONE', 'FM'],
	[436.66, 'Geoscan-5', 'FM'],
	[436.665, 'HADES-L, SO-132', 'FM'],
	[436.68, 'Marina', 'CW'],
	[436.725, 'AstroLine-2', 'FM'],
	[436.73, 'AISTECHSAT-2', 'FM'],
	[436.75, 'ROBUSTA-3A', 'FM'],
	[436.785, 'GRBBeta', 'CW'],
	[436.788, 'SNUGLITE-III-DURI', 'FM'],
	[436.795, 'SaudiSat-1C, SO-50', 'FM'],
	[436.83, 'ARICA-2', 'CW'],
	[436.835, 'Colibri-S, Kolibri-S', 'CW'],
	[436.838, 'CO-55 beacon, CUTE-I beacon', 'CW'],
	[436.848, 'CO-57 beacon, XI-IV beacon', 'CW'],
	[436.85, 'PHI-1', 'FM'],
	[436.865, 'AstroLine-1', 'FM'],
	[436.87, 'KOSTKA, Vizard-ion', 'CW'],
	[436.875, 'HADES-SA, SO-127', 'FM'],
	[436.888, 'HADES-E2, SO-131, UNNE-1B', 'FM'],
	[436.925, 'LASARsat, MO-112', 'CW'],
	[436.94, 'Geoscan-6', 'FM'],
	[436.95, 'HA-1, QMR-KWT-2', 'FM'],
	[436.965, 'CP-16, SAL-E', 'FM'],
	[436.99, 'BSUSat-2, CubeBel-2', 'FM'],
	[437, 'Nanozond-1', 'FM'],
	[437.02, 'INNOCUBE beacon', 'CW'],
	[437.025, 'SONATE-2', 'CW'],
	[437.05, 'GALAPAGOS-UTE-SWSU', 'FM'],
	[437.075, 'FO-99 beacon', 'CW'],
	[437.125, 'CRIMSON-1, Foresail-1p', 'FM'],
	[437.15, 'Astrocast-0.1, MO-105, SMOG-P', 'FM'],
	[437.16, 'CSTP-4.3', 'FM'],
	[437.175, 'FSI-SAT2', 'CW'],
	[437.18, 'K-HERO, Luca-1', 'FM'],
	[437.195, 'PARUS-T3, PARUS-6U1', 'FM'],
	[
		437.2,
		'CAS-3H beacon, Gemini-Pollux, LilacSat-2 beacon, STARS-AO',
		'FM'
	],
	[437.225, 'CAS-3H, LilacSat-2', 'FM'],
	[437.24, 'CSTP-4.2', 'FM'],
	[437.25, 'CANVAS, CUTE, GOMX-1, SUCHAI-4', 'FM'],
	[437.265, 'CPSAT', 'CW'],
	[
		437.275,
		'CO-65 beacon, CUTE1.7+APDII beacon, STARS-daughter beacon',
		'CW'
	],
	[437.3, 'Gxiba-1', 'FM'],
	[437.305, 'STARS-mother beacon', 'CW'],
	[437.32, 'CSTP-4.1', 'FM'],
	[
		437.325,
		'AEPEX, Humsat-D, ITUpSat-1, SharjahSat-1, SPRITE, VZLUsat-2',
		'FM'
	],
	[437.345, 'CO-58, MO-110, XI-V', 'CW'],
	[437.35, 'HA-1 beacon, SAKHACUBE-CHOLBON, STARS-AO beacon', 'FM'],
	[437.355, 'ZACube-1', 'CW'],
	[437.375, 'BIRDS-X, BisonSat, Dragonfly, UWE-4, VELOX-III', 'CW'],
	[437.385, 'KKS-1 beacon, UWE-4', 'CW'],
	[437.4, 'SamSat-ION2, SamSat-Ionosphere, STARS-AO', 'FM'],
	[437.41, 'LEV-1', 'CW'],
	[437.425, 'UniSat-7', 'FM'],
	[437.443, 'BY70-4', 'FM'],
	[437.445, 'CubeBug-2, KKS-1, LO-74', 'FM'],
	[437.465, 'CO-58 beacon, STARS-daughter, XI-V beacon', 'CW'],
	[437.47, 'CO-55, CUTE-I', 'CW'],
	[437.475, 'CO-65, CUTE1.7+APDII', 'CW'],
	[437.485, 'CO-66, SEEDS-II, SOMP, STARS-mother', 'CW'],
	[437.49, 'CO-57, XI-IV', 'CW'],
	[437.5, 'INSPIRESat-1', 'FM'],
	[437.503, 'SOMP beacon', 'CW'],
	[437.505, 'AISat beacon, FO-126, OrigamiSat-2', 'CW'],
	[437.525, 'Humsat-D', 'CW'],
	[437.568, 'STRaND-1', 'FM'],
	[437.625, 'UmKA-1', 'FM'],
	[437.644, 'HA-1 beacon', 'FM'],
	[437.665, 'INHA-RoSAT', 'FM'],
	[437.725, 'CSTP-4.4', 'FM'],
	[437.73, 'TUSUR-GO', 'CW'],
	[437.775, 'Suomi-100', 'FM'],
	[437.78, 'HYDRA-W', 'FM'],
	[437.8, 'CloudCT-Precursor, ISS, SNIPE-D, TOM-1, TOM-2, TOM-3', 'FM'],
	[437.825, 'ISS, VIZARD-meteo', 'FM'],
	[437.875, 'Svyatobor-1', 'FM']
];

/* Satellites at 400-402 MHz and 2.2-2.43 GHz. */
const SATS_S = [
	[400.22, 'Centauri-7, Centauri-8', 'FM'],
	[400.25, 'SHIELDS-1', 'FM'],
	[400.36, 'OptiSat', 'FM'],
	[400.5, 'ARQSAT-1, FEMTO-1, OTTER-24C, OTP-2, Replicator-2', 'FM'],
	[400.575, 'CUBEL, PIXL-1', 'FM'],
	[400.657, 'Kineis-1A, Kineis-1B, Kineis-1E', 'FM'],
	[400.662, 'Kineis-3A, Kineis-3C', 'FM'],
	[400.96, 'LEOPARD', 'CW'],
	[401.015, 'SITRO-AIS-13', 'FM'],
	[401.017, 'Zorkiy-2M-7', 'FM'],
	[
		401.025,
		'OTTER, SITRO-AIS-37, T_MicroSat-1, T_MicroSat-2, T_MicroSat-3, others',
		'FM'
	],
	[401.027, 'Zorkiy-2M-2', 'FM'],
	[401.03, 'KSM1-A', 'FM'],
	[401.033, 'SITRO-AIS-58', 'FM'],
	[401.035, 'SITRO-AIS-14', 'FM'],
	[401.045, 'SITRO-AIS-38', 'FM'],
	[401.05, 'Flamingo-1, SITRO-AIS-53', 'FM'],
	[401.055, 'SITRO-AIS-15', 'FM'],
	[401.06, 'KSM1-B', 'FM'],
	[401.065, 'SITRO-AIS-39', 'FM'],
	[401.07, 'Zorkiy-2M-2', 'FM'],
	[401.075, 'SITRO-AIS-16', 'FM'],
	[401.08, 'SITRO-AIS-54', 'FM'],
	[401.085, 'SITRO-AIS-40', 'FM'],
	[401.09, 'KSM1-D', 'FM'],
	[401.092, 'SITRO-AIS-62', 'FM'],
	[401.095, 'SITRO-AIS-17', 'FM'],
	[401.105, 'SITRO-AIS-41', 'FM'],
	[401.108, 'SITRO-AIS-55', 'FM'],
	[401.115, 'SITRO-AIS-18', 'FM'],
	[401.12, 'KSM1-C', 'FM'],
	[401.124, 'NAPA-2', 'FM'],
	[401.125, 'NAPA-1, SITRO-AIS-42', 'FM'],
	[401.134, 'SITRO-AIS-5', 'FM'],
	[401.135, 'SITRO-AIS-19', 'FM'],
	[401.14, 'CoRAL', 'FM'],
	[401.145, 'SITRO-AIS-43', 'FM'],
	[401.15, 'DCS-1, NAPA-2', 'FM'],
	[401.155, 'SITRO-AIS-20', 'FM'],
	[401.165, 'SITRO-AIS-44, Zorkiy-2M-5', 'FM'],
	[401.17, 'SITRO-AIS-6', 'FM'],
	[401.173, 'SITRO-TD-3', 'FM'],
	[401.175, 'Al-Munther, SITRO-AIS-21', 'FM'],
	[401.18, 'Zorkiy-2M-VPE', 'FM'],
	[401.185, 'SITRO-AIS-45', 'FM'],
	[401.195, 'SITRO-AIS-22', 'FM'],
	[401.197, 'SITRO-TD-4', 'FM'],
	[401.2, 'COSMO, SITRO-AIS-7, SITRO-AIS-51', 'FM'],
	[401.205, 'SITRO-AIS-46', 'FM'],
	[401.212, 'Zorkiy-2M-VPE', 'FM'],
	[401.215, 'SITRO-AIS-23, SITRO-AIS-56', 'FM'],
	[401.225, 'SITRO-AIS-47', 'FM'],
	[401.23, 'SITRO-AIS-8, Zorkiy-2M-5', 'FM'],
	[401.235, 'SITRO-AIS-24', 'FM'],
	[401.245, 'SITRO-AIS-48, Zorkiy-2M-7', 'FM'],
	[401.25, 'ERMIS-2', 'FM'],
	[401.26, 'SITRO-AIS-9, SITRO-AIS-25', 'FM'],
	[401.29, 'SITRO-AIS-10, SITRO-AIS-26', 'FM'],
	[401.313, 'ERMIS-3', 'FM'],
	[401.315, 'Grifon-1', 'FM'],
	[401.32, 'Hydra-2, SITRO-AIS-11, SITRO-AIS-27', 'FM'],
	[401.334, 'EMISAR', 'CW'],
	[401.35, 'SITRO-AIS-12, SITRO-AIS-28', 'FM'],
	[401.36, 'BALKAN-1, BOTSAT-1, PADRE, Platform-6', 'FM'],
	[401.4, 'INTUITION-1', 'FM'],
	[
		401.415,
		'ION-SCV-012, ION-SCV-013, ION-SCV-014, ION-SCV-015, ION-SCV-016, others',
		'FM'
	],
	[401.44, 'Grifon-3', 'FM'],
	[401.48, 'Zorkiy-2M', 'FM'],
	[401.5, 'CTC-0, IPoS-TDsM, Mice-1, NasbSat-1', 'FM'],
	[
		401.51,
		'ConnectaIoT-1, ConnectaIoT-5, ConnectaIoT-9, ConnectaIoT-13',
		'FM'
	],
	[
		401.52,
		'ConnectaIoT-2, ConnectaIoT-6, ConnectaIoT-10, ConnectaIoT-14',
		'FM'
	],
	[401.525, 'Connecta-T1_1, Connecta-T1_2', 'FM'],
	[
		401.53,
		'ConnectaIoT-3, ConnectaIoT-7, ConnectaIoT-11, ConnectaIoT-15',
		'FM'
	],
	[
		401.54,
		'ConnectaIoT-4, ConnectaIoT-8, ConnectaIoT-12, ConnectaIoT-16, others',
		'FM'
	],
	[401.55, 'ERMIS-1', 'FM'],
	[401.58, 'TORO-3', 'FM'],
	[401.6, 'NasbSat-1', 'FM'],
	[401.62, 'PEARL-1B', 'FM'],
	[401.634, 'A-SEANSAT-PG1', 'FM'],
	[
		401.7,
		'FossaSat-2E18, FossaSat-2E19, FossaSat-2E21, FossaSat-2E22, others',
		'FM'
	],
	[401.725, 'LUNA-1, LUNA-2', 'FM'],
	[
		401.735,
		'BRO-6, BRO-13, BRO-14, BRO-15, BRO-18, BRO-19, BRO-21, BRO-22, BRO-31',
		'FM'
	],
	[401.775, 'SLEDGE', 'FM'],
	[401.8, 'NasbSat-2', 'FM'],
	[401.85, 'RAFS, UVSQ-SAT-NG', 'FM'],
	[401.895, 'SpIRIT', 'FM'],
	[401.95, 'RAFS', 'FM'],
	[2202, 'REAL, ROBUSTA-3A beacon', 'FM'],
	[2203.2, 'SARAL', 'FM'],
	[2208, 'UVSQ-SAT-NG', 'FM'],
	[2212, 'LEV-1 beacon', 'CW'],
	[2217, 'CRIMSON-1', 'FM'],
	[2218, 'ERMIS-1, ERMIS-2, ERMIS-3', 'FM'],
	[2220, 'COSMO, T_MicroSat-2', 'FM'],
	[2222, 'IPoS-TDsM', 'FM'],
	[2222.5, 'OTP-2', 'FM'],
	[2230, 'PHI-1', 'FM'],
	[2240, 'ConnectaIoT-15, ConnectaIoT-16, Flamingo-1', 'FM'],
	[2243, 'Mice-1', 'FM'],
	[2243.5, 'UASAT-NANO', 'FM'],
	[2246.2, 'UASAT-NANO', 'FM'],
	[2247.5, 'ION-SCV-019', 'FM'],
	[2259, 'AISat', 'FM'],
	[2260.5, 'BRO-18', 'FM'],
	[2261.95, 'BusanSat', 'FM'],
	[2262.5, 'CUBEL, PIXL-1', 'FM'],
	[2265.5, 'ION-SCV-013', 'FM'],
	[2267, 'RAFS', 'FM'],
	[2275, 'OptiSat', 'FM'],
	[2275.5, 'ION-SCV-017, TOM-1, TOM-2, TOM-3', 'FM'],
	[2277.5, 'PADRE, Platform-6', 'FM'],
	[2279.1, 'LEOPARD', 'CW'],
	[2285.5, 'RAFS', 'FM'],
	[2401.88, 'UND-ROADS-1, UND-ROADS-2', 'FM'],
	[2402, 'CUTE, PARUS-T3, PARUS-6U1, SPRITE, UmKA-1', 'FM'],
	[2403, 'Astrocast-0.1, Tianyi-2', 'FM'],
	[2403.5, 'BEE-1000, BEE-1012, UEL-Y-Sys', 'FM'],
	[
		2405,
		'AEPEX, GRBBeta beacon, SharjahSat-1, SNUGLITE-III-DURI, others',
		'FM'
	],
	[2405.3, 'CANVAS', 'FM'],
	[2409, 'Tianyi-4, Xiaoxiang-4', 'FM'],
	[2410, 'Scorpion, Suomi-100', 'FM'],
	[2417, 'INHA-RoSAT', 'FM'],
	[2425.1, 'SPIRONE', 'FM']
];

/* 363-492 MHz */
const W = 'Handheld transceivers and hobby', H = 'Amateur radio',
      P = 'Police, business, public services', D = 'Sensors, remotes, data',
      M = 'Sea and air', S = 'Satellites and space', T = 'Phones and internet',
      R = 'Radio and TV', X = 'Test signals', G = 'Time, navigation, radar';

band(X, 'Experimental low band 351-363', 351, 363, 'NFM', 12.5,
     'Experimental', 'Low-band PLL extension. 351.200 MHz is a target DMR test frequency; reception has not yet been verified on this board.',
     [at(351.2, '351.200 DMR test', 'NFM')]);

band(W, 'PMR446', 446, 446.2, 'FM', 12.5, 'Europe',
     'License-free handheld transceivers. Channels 9-16 were added later. DMR uses the same channels.',
     seq('', 446.00625, 12.5, 16));
band(W, 'PMR446 digital (dPMR)', 446, 446.2, 'FM', 6.25, 'Europe',
     'Data. Narrow digital channels.', seq('d', 446.003125, 6.25, 32));
band(W, 'LPD433', 433.05, 434.79, 'FM', 25, 'Europe',
     'Low power handheld transceivers, shared with remotes and sensors.',
     seq('', 433.075, 25, 69));
band(W, 'KDR 444 (SRBR)', 444.5875, 444.9875, 'FM', 25, 'Sweden',
     'License-free short range radio. Norway: channel 6 is 444.975, 7 and 8 do not exist.',
     [444.6, 444.65, 444.8, 444.825, 444.85, 444.875, 444.925, 444.975].map(
	     (f, i) => [f, String(i + 1)]));
band(W, 'FRS and GMRS', 462.54, 467.73, 'FM', 12.5, 'Americas',
     'Handheld transceivers in USA, Canada, Mexico, Brazil.', [
	     ...seq('', 462.5625, 25, 7), ...seq('', 467.5625, 25, 7, 8),
	     ...seq('', 462.55, 25, 8, 15)
     ]);
band(W, 'GMRS repeater inputs', 467.54, 467.74, 'FM', 25, 'USA', '',
     seq('R', 467.55, 25, 8, 15));
band(W, 'UHF CB', 476.4125, 477.425, 'FM', 12.5, 'Australia, New Zealand',
     '5 and 35: emergency. 11: calling. 22 and 23: data. 40: road.',
     [...seq('', 476.425, 25, 40), ...seq('', 476.4375, 25, 40, 41)].filter(
	     c => !['61', '62', '63'].includes(c[1])));
band(W, 'Public radio 409', 409.74, 410, 'FM', 12.5, 'China', '',
     seq('', 409.75, 12.5, 20));
band(W, 'Specified low power', 422.04, 422.31, 'FM', 12.5, 'Japan',
     '1-9 leisure, 10-20 business. Numbering differs by manufacturer.',
     [...seq('', 422.2, 12.5, 9), ...seq('', 422.05, 12.5, 11, 10)]);
band(W, 'UHF PRS', 477.5125, 478, 'FM', 12.5, 'Malaysia', '',
     seq('', 477.525, 12.5, 38));
band(W, 'FRS Taiwan', 467.5, 467.69, 'FM', 12.5, 'Taiwan', '',
     seq('', 467.5125, 12.5, 14));
band(W, 'Business itinerant', 464.4, 469.6, 'FM', 12.5, 'USA',
     'Construction sites, shops, events.', [
	     at(464.5, 'Itinerant, brown dot'),
	     at(464.55, 'Itinerant, yellow dot'), at(467.85, 'Silver star'),
	     at(467.875, 'Gold star'), at(467.9, 'Red star'),
	     at(467.925, 'Blue star'), at(469.5, 'Itinerant'),
	     at(469.55, 'Itinerant')
     ]);
band(W, 'Simple UK Light', 449.3, 449.49, 'FM', 12.5, 'UK',
     'Shared business channels.',
     [at(449.3125, '1'), at(449.4, '2'), at(449.475, '3')]);

band(H, '70 cm: whole band', 430, 440, 'FM', 12.5, 'World',
     'USA: 420-450 MHz.');
band(H, '70 cm: CW, SSB, weak signals', 432, 432.4, 'USB', .5, 'Europe', '', [
	at(432.05, 'CW calling', 'CW'), at(432.2, 'SSB calling'),
	at(432.35, 'Microwave talkback'), at(432.37, 'Meteor scatter'),
	at(432.174, 'FT8')
]);
band(H, '70 cm: beacons', 432.4, 432.49, 'CW', .5, 'Europe',
     'Spacing approx. 1 kHz, continuous transmission.',
     raster(432.4, 432.49, 5).map(c => [c[0], c[1], 'CW']));
band(H, '70 cm: FM simplex', 433.4, 433.6, 'FM', 25, 'Europe', '',
     raster(433.4, 433.575, 25)
	     .map(c => [c[0], {
			  433.4: 'SSTV 433.4',
			  433.45: 'Digital voice calling 433.45',
			  433.5: 'FM calling 433.5'
		  }[c[1]] || c[1]]));
band(H, '70 cm: repeaters, 1.6 / 2 MHz shift', 434.6, 434.9875, 'FM', 12.5,
     'Europe', 'Repeater outputs, most of Scandinavia.',
     raster(434.6, 434.975, 12.5));
band(H, '70 cm: repeaters, 7.6 MHz shift', 438.65, 439.5875, 'FM', 12.5,
     'Germany, Austria, Switzerland', 'Repeater outputs.',
     raster(438.65, 439.575, 12.5));
band(H, '70 cm: repeaters UK', 433, 433.375, 'FM', 25, 'UK',
     'Outputs. Elsewhere these are inputs.', raster(433, 433.375, 25));
band(H, '70 cm: repeaters France, Benelux', 430.025, 430.375, 'FM', 12.5,
     'France, Belgium, Netherlands', '', raster(430.025, 430.375, 12.5));
band(H, '70 cm: repeater inputs', 431.05, 431.9875, 'FM', 12.5, 'Europe',
     'Direct reception of nearby stations.',
     raster(431.05, 431.975, 12.5));
band(H, '70 cm: repeater inputs, 2 MHz shift', 432.6, 432.9875, 'FM', 12.5,
     'Europe', '', raster(432.6, 432.975, 12.5));
band(H, '70 cm: internet voice gateways', 433.94, 434.06, 'FM', 12.5, 'Europe',
     '',
     [433.95, 433.9625, 433.975, 433.9875, 434.0125, 434.025, 434.0375,
      434.05].map(f => [f, String(f)]));
band(H, '70 cm: data', 432.49, 439.9875, 'FM', 12.5, 'Europe', 'Data.', [
	at(432.5, 'APRS'), at(433.775, 'LoRa APRS'),
	at(439.9125, 'LoRa APRS UK'), at(439.9875, 'DAPNET pager'),
	...raster(434.45, 434.575, 25), ...raster(438.025, 438.175, 12.5)
]);
band(H, '70 cm: digital repeaters', 438.2, 438.625, 'FM', 12.5, 'Europe',
     'Data. D-Star, DMR, C4FM.', raster(438.2, 438.625, 12.5));
band(H, '70 cm: USA', 420, 450, 'FM', 25, 'USA', '', [
	at(432.1, 'SSB and CW calling', 'USB'), at(445.925, 'APRS, some areas'),
	at(446, 'FM calling'), at(446.5, 'Simplex'), at(441, 'Packet'),
	at(444, 'Repeater range from 442')
]);

band(S, 'Amateur satellites 435-438', 435, 438, 'FM', 5, 'World',
     'Reception during a pass, approx. 10 minutes. Doppler shift up to 10 kHz. Mostly short data or Morse beacons. SO-50 is an FM repeater.',
     SATS_UHF);
band(S, 'ISS, spacesuits', 414, 417.3, 'FM', 25, 'World',
     'Data. Active during spacewalks only, very weak.',
     [at(414.2, 'EVA 1'), at(417.1, 'EVA 2')]);
band(S, 'Weather satellites, platforms, time', 399.9, 403, 'FM', 5, 'World',
     'Data.', [
	     at(400.1, 'Standard frequency'), at(401.65, 'Argos trackers'),
	     at(401.7, 'GOES platforms'), ...SATS_S.filter(c => c[0] < 1000)
     ]);
band(D, 'Weather balloons', 400.15, 406, 'FM', 10, 'World',
     'Data. Launched at approx. 00 and 12 UTC. Continuous transmission for several hours.',
     raster(400.5, 406, 500).concat([
	     at(402.7, '402.7'), at(403.7, '403.7'), at(404.8, '404.8'),
	     at(405.3, '405.3')
     ]));
band(D, 'Medical implants', 401, 406, 'FM', 300, 'World',
     'Data. Very weak, range of a few meters.', seq('MICS ', 402.15, 300, 10));
band(M, 'Emergency beacons', 406, 406.1, 'FM', 1, 'World',
     'Data. Distress beacons of ships, aircraft and persons. 0.5 s every 50 s. Report repeated signals to the rescue service.',
     [
	     at(406.025, 'A'), at(406.028, 'B'), at(406.031, 'C'),
	     at(406.037, 'F'), at(406.04, 'G')
     ]);
band(M, 'On-board ships', 457.5, 467.6, 'FM', 12.5, 'World',
     'Crew communication on ships and ferries.', [
	     at(457.525, '1'), at(457.5375, '2'), at(457.55, '3'),
	     at(457.5625, '4'), at(457.575, '5'), at(467.525, '1 R'),
	     at(467.5375, '2 R'), at(467.55, '3 R'), at(467.5625, '4 R'),
	     at(467.575, '5 R')
     ]);
band(M, 'Military aircraft', 363, 399.9, 'AM', 25, 'World',
     'AM voice, total range 225-400 MHz. Frequencies differ by country. Partly digital or frequency hopping.');
band(D, '433 MHz remotes and sensors', 433.05, 434.79, 'AM', 10,
     'Europe, Africa',
     'Data. Car keys, garage doors, thermometers, tire pressure sensors. Short bursts.',
     [
	     at(433.42, 'Blinds (Somfy)'), at(433.92, 'Common channel'),
	     at(434.42, 'Upper channel'), at(433.175, 'LoRa 1'), at(433.375, 'LoRa 2'),
	     at(433.575, 'LoRa 3')
     ]);
band(D, 'Garage doors', 389.9, 390.1, 'AM', 5, 'North America', 'Data.',
     [at(390, '390')]);
band(P, 'Emergency services TETRA', 380, 395, 'FM', 25, 'Europe',
     'Data, encrypted (Rakel, SINE, Nodnett, Virve, BOS). Base stations at 390-395 transmit continuously, suitable as antenna test.',
     [...raster(390.0125, 390.4875, 25)]);
band(P, 'Civil TETRA and trunked radio', 410, 430, 'FM', 12.5, 'Europe',
     'Data. Airports, public transport, utilities. Base stations at 420-430.',
     raster(420, 430, 1000));
band(P, 'Business radio', 440, 450, 'FM', 12.5, 'Europe',
     'Taxis, security, construction sites. Partly digital (DMR).',
     raster(440, 450, 1000));
band(P, 'Business and local radio', 450, 470, 'FM', 12.5, 'World',
     'USA: police, fire, business.', raster(450, 470, 1000));
band(P, 'Pagers', 465.9, 466.3, 'FM', 12.5, 'Europe',
     'Data. POCSAG.', [
	     at(465.97, 'Germany 1'), at(466.075, 'Germany 2'),
	     at(466.23, 'Germany 3')
     ]);
band(P, 'Medical channels MED 1-8', 462.99, 463.19, 'FM', 25, 'USA',
     'Ambulance to hospital communication.', seq('MED ', 463, 25, 8));
band(P, 'Government', 406.1, 420, 'FM', 12.5, 'USA',
     'Federal agencies, mostly digital.');
band(T, '450 MHz mobile broadband', 451, 467.5, 'FM', 1000, 'Europe, others',
     'Data. Uplink 451-457.5, downlink 461-467.5.',
     [at(463.5, 'Towers, band 72'), at(465, 'Towers, band 31')]);
band(R, 'TV channels', 470, 492, 'FM', 8000, 'Europe',
     'Data. Bandwidth 8 MHz, flat noise-like spectrum.',
     [at(474, '21'), at(482, '22'), at(490, '23')]);
band(R, 'TV channels', 470, 492, 'FM', 6000, 'Americas',
     'Data. In some cities public safety radio (T-band).',
     [at(473, '14'), at(479, '15'), at(485, '16'), at(491, '17')]);
band(R, 'Wireless microphones', 470, 492, 'FM', 25, 'World',
     'Theaters and concerts, in unused TV channels. Up to 694 MHz.');

/* 1800-2934 MHz */
band(T, 'DECT cordless phones', 1880, 1900, 'FM', 1728, 'Europe',
     'Data. TDMA frames of 10 ms.',
     Array.from({length: 10},
		(_, i) => [+(1897.344 - i * 1.728).toFixed(3), String(i)]));
band(T, 'DECT 6.0', 1920, 1930, 'FM', 1728, 'Americas', 'Data.',
     seq('', 1921.536, 1728, 5, 0));
band(T, 'Phone towers 1800 (band 3)', 1805, 1880, 'FM', 5000, 'World',
     'Data. 2G and 4G.', raster(1810, 1875, 5000));
band(T, 'Phone towers 1900 (band 2, 25)', 1930, 1995, 'FM', 5000, 'Americas',
     'Data.', raster(1932.5, 1992.5, 5000));
band(T, 'Phones 1900, uplink', 1850, 1915, 'FM', 5000, 'Americas', 'Data.');
band(T, 'Phones 2100, uplink (band 1)', 1920, 1980, 'FM', 5000, 'World',
     'Data. Nearby phones.', raster(1922.5, 1977.5, 5000));
band(T, 'Phone towers 2100 (band 1, 66)', 2110, 2200, 'FM', 5000, 'World',
     'Data. Above 2170: Americas.', raster(2112.5, 2167.5, 5000));
band(T, 'Phones 1900 and 2000, TDD', 1880, 2025, 'FM', 5000, 'China, others',
     'Data. Bands 39 and 34.', [at(1900, 'Band 39'), at(2017.5, 'Band 34')]);
band(P, 'Railway radio FRMCS', 1900, 1910, 'FM', 5000, 'Europe',
     'Data. In deployment.', [at(1905, 'Middle')]);
band(T, 'Phones 2300, TDD (band 40)', 2300, 2400, 'FM', 10000, 'Asia, Europe',
     'Data.', raster(2310, 2390, 20000));
band(T, 'Mobile broadband (band 30)', 2305, 2360, 'FM', 5000, 'USA', 'Data.',
     [at(2310, 'Uplink'), at(2355, 'Towers')]);
band(T, 'Phones 2600, uplink (band 7)', 2500, 2570, 'FM', 5000, 'World',
     'Data.', raster(2510, 2560, 10000));
band(T, 'Phones 2600, TDD (band 38, 41)', 2496, 2690, 'FM', 10000, 'World',
     'Data. Europe: 2570-2620.', raster(2575, 2615, 10000));
band(T, 'Phone towers 2600 (band 7)', 2620, 2690, 'FM', 5000, 'World', 'Data.',
     raster(2630, 2680, 10000));
band(T, 'Wi-Fi', 2401, 2495, 'AM', 5000, 'World',
     'Data. Bandwidth 20 MHz. USA: channels 1-11. Channel 14: Japan, 802.11b only.',
     [...seq('', 2412, 5000, 13), at(2484, '14')]);
band(T, 'Bluetooth', 2402, 2480, 'AM', 1000, 'World',
     'Data. 1600 hops per second.',
     raster(2402, 2480, 1000).map((c, i) => [c[0], String(i)]));
band(T, 'Bluetooth Low Energy', 2402, 2480, 'AM', 2000, 'World',
     'Data. 37-39: advertising channels, periodic short packets.', [
	     at(2402, '37 adv'), at(2426, '38 adv'), at(2480, '39 adv'),
	     ...seq('', 2404, 2000, 11, 0), ...seq('', 2428, 2000, 26, 11)
     ]);
band(D, 'Zigbee, Thread, Matter', 2405, 2480, 'AM', 5000, 'World',
     'Data. Smart lamps and sensors.', seq('', 2405, 5000, 16, 11));
band(D, 'Model planes, drones, toys, mice', 2400, 2483.5, 'AM', 1000, 'World',
     'Data. Frequency hopping over the whole band.');
band(D, 'Microwave ovens', 2430, 2480, 'AM', 1000, 'World',
     'Pulsed at 50 or 60 Hz, unstable frequency.',
     [at(2450, 'Middle'), at(2455, '2455'), at(2460, '2460')]);
band(R, 'Analog video transmitters', 2400, 2483.5, 'FM', 18000, 'World',
     'Analog cameras and baby monitors.',
     [at(2414, '1'), at(2432, '2'), at(2450, '3'), at(2468, '4')]);
band(H, '13 cm: narrow band', 2320, 2322, 'USB', .5, 'Europe', '', [
	at(2320.2, 'SSB calling'), at(2320.15, 'CW', 'CW'),
	at(2320.012, 'Moonbounce', 'CW')
]);
band(H, '13 cm: beacons', 2320.75, 2321, 'CW', .5, 'Europe', '',
     raster(2320.8, 2320.995, 5).map(c => [c[0], c[1], 'CW']));
band(H, '13 cm: narrow band elsewhere', 2304, 2310, 'USB', .5, 'USA, others',
     '', [at(2304.1, 'Calling')]);
band(H, '13 cm: TV and data', 2322, 2400, 'FM', 1000, 'Europe', '',
     [at(2338.5, 'ATV'), at(2355, 'Digital'), at(2367.5, 'Repeaters')]);
band(H, '13 cm: satellites and mesh', 2400, 2450, 'USB', 1, 'World',
     'QO-100 uplinks of nearby stations.', [
	     at(2400.05, 'QO-100, lower edge', 'CW'),
	     at(2400.175, 'QO-100, middle'), at(2400.3, 'QO-100, upper edge'),
	     at(2405.5, 'QO-100 TV'),
	     ...SATS_S.filter(c => c[0] >= 2400 && c[0] < 2450)
     ]);
band(S, 'Spacecraft downlinks', 2200, 2290, 'CW', 100, 'World',
     'Data. Requires a dish.', SATS_S.filter(c => c[0] >= 2200 && c[0] < 2300));
band(S, 'Spacecraft uplinks', 2025, 2110, 'CW', 100, 'World',
     'Ground stations. Rarely receivable.');
band(S, 'Deep space', 2290, 2300, 'CW', 1, 'World', 'Requires a very large dish.');
band(S, 'Satellite phones', 2170, 2200, 'FM', 5000, 'World',
     'Data. Also in-flight internet in Europe.');
band(S, 'Satellite radio', 2320, 2345, 'FM', 1000, 'North America',
     'Data. SiriusXM.', [at(2326.25, 'Sirius'), at(2338.75, 'XM')]);
band(S, 'Globalstar', 2483.5, 2500, 'FM', 1230, 'World', 'Data.',
     seq('', 2484.39, 1230, 13));
band(S, 'Radio astronomy', 2690, 2700, 'AM', 1000, 'World',
     'Protected band without transmitters. Shows the receiver noise.',
     [at(2695, 'Center')]);
band(G, 'Airport radar', 2700, 2900, 'AM', 1000, 'World',
     'Short pulse sequence each time the antenna beam passes the receiver, every 4-5 s.',
     raster(2710, 2890, 20000));
band(G, 'Ship and weather radar', 2900, 3100, 'AM', 1000, 'World',
     'Ships at approx. 3050.', [at(2920, '2920'), at(3050, 'Ships')]);
band(X, 'Crystal harmonics', 363, 2934, 'CW', 40000, '',
     'Constant carriers at multiples of 40 MHz from the on-board crystal. Suitable as test signals.',
     raster(1840, 2920, 40000).map(c => [c[0], c[1], 'CW']));

/* Above 2934 MHz: reception verified at 5190 and 5210 MHz only */
band(T, '5G phone towers (n78)', 3300, 3800, 'FM', 30000, 'Europe, Asia',
     'Data. 3400-3800 in Europe.', raster(3410, 3790, 20000));
band(T, '5G (n77, CBRS)', 3450, 3980, 'FM', 10000, 'USA',
     'Data. CBRS: 3550-3700.', [at(3625, 'CBRS'), at(3840, 'C-band')]);
band(H, '9 cm', 3400, 3410, 'USB', .5, 'Europe', '',
     [at(3400.1, 'Narrow band and moonbounce')]);
band(S, 'Satellite TV, C band', 3400, 4200, 'FM', 1000, 'World',
     'Data. Requires a large dish.', [at(3950, 'Middle')]);
band(G, 'Radar altimeters', 4200, 4400, 'FM', 1000, 'World',
     'Frequency sweeps of aircraft at low altitude.', [at(4300, 'Middle')]);
band(P, 'Public safety broadband', 4940, 4990, 'FM', 5000, 'USA', 'Data.',
     [at(4965, 'Middle')]);
band(G, 'Microwave landing', 5030, 5091, 'AM', 300, 'World', 'Rarely used.');
band(R, 'Drone video, analog', 5640, 5945, 'FM', 1000, 'World',
     'Bandwidth far above the 100 kHz of the receiver, no picture.',
     seq('Race ', 5658, 37000, 8));
band(H, '5 cm', 5650, 5850, 'USB', .5, 'World', '',
     [at(5760.1, 'Narrow band and moonbounce'), at(5668.2, 'Narrow band')]);
band(G, 'Weather radar', 5600, 5650, 'AM', 1000, 'World',
     'Short pulse sequence each time the antenna beam passes the receiver.',
     [at(5625, 'Middle')]);
band(P, 'Road toll', 5795, 5815, 'AM', 5000, 'Europe', 'Data.',
     seq('', 5797.5, 5000, 4));
band(P, 'Vehicles and traffic lights (V2X)', 5855, 5925, 'AM', 10000, 'World', 'Data.',
     [at(5900, 'Vehicles, Europe')]);
band(S, 'Satellite uplinks, C band', 5925, 6425, 'FM', 1000, 'World',
     'Data. Large ground stations.');
band(T, 'Wi-Fi 6 GHz', 5945, 7125, 'AM', 20000, 'World',
     'Data. Europe: up to 6425.',
     Array.from({length: 59}, (_, i) => [5955 + i * 20, String(1 + i * 4)]));
band(T, 'Wi-Fi 5 GHz', 5170, 5895, 'AM', 20000, 'World',
     'Data. Europe: up to 140, low power above.', [
	     36,  40,  44,  48,	 52,  56,  60,	64,  100, 104, 108, 112, 116,
	     120, 124, 128, 132, 136, 140, 144, 149, 153, 157, 161, 165
     ].map(n => [5000 + n * 5, String(n)]));

/* Other bands: outside the tuning ranges, or unverified at 713-1461 MHz */
band(G, 'Time signals, long wave', .04, .1, 'CW', .1, 'World', '', [
	at(.0775, 'DCF77 Germany'), at(.06, 'MSF UK, WWVB USA'),
	at(.04, 'JJY Japan'), at(.0685, 'BPC China')
]);
band(G, 'Radio beacons (NDB)', .19, .535, 'CW', 1, 'World',
     'Morse identifiers, near airports.');
band(M, 'NAVTEX', .48, .52, 'USB', 1, 'World',
     'Data. Marine weather and warnings.',
     [at(.518, 'English'), at(.49, 'National')]);
band(P, 'Avalanche beacons', .456, .458, 'CW', .1, 'World', '',
     [at(.457, 'LVS')]);
band(R, 'Long wave', .1485, .2835, 'AM', 9, 'Europe, Africa', '',
     seq('', .153, 9, 15));
band(R, 'Medium wave', .5265, 1.6065, 'AM', 9, 'Europe, Asia, Africa',
     'Americas: 10 kHz steps up to 1.7 MHz.', raster(.531, 1.602, 9));
for (const [n, a, b] of [['120 m', 2.3, 2.495], ['90 m', 3.2, 3.4],
			 ['75 m', 3.9, 4], ['60 m', 4.75, 5.06],
			 ['49 m', 5.9, 6.2], ['41 m', 7.2, 7.45],
			 ['31 m', 9.4, 9.9], ['25 m', 11.6, 12.1],
			 ['22 m', 13.57, 13.87], ['19 m', 15.1, 15.83],
			 ['16 m', 17.48, 17.9], ['15 m', 18.9, 19.02],
			 ['13 m', 21.45, 21.85], ['11 m', 25.67, 26.1]])
	band(R, 'Short wave ' + n, a, b, 'AM', 5, 'World', '');
for (const [n, a, b, cw, ft8, ssb] of [
	     ['2200 m', .1357, .1378, .1365],
	     ['630 m', .472, .479, .4725, .4742],
	     ['160 m', 1.81, 2, 1.836, 1.84, 1.843],
	     ['80 m', 3.5, 3.8, 3.56, 3.573, 3.69],
	     ['60 m', 5.3515, 5.3665, 5.352, 5.357, 5.3545],
	     ['40 m', 7, 7.2, 7.03, 7.074, 7.09],
	     ['30 m', 10.1, 10.15, 10.116, 10.136],
	     ['20 m', 14, 14.35, 14.06, 14.074, 14.285],
	     ['17 m', 18.068, 18.168, 18.086, 18.1, 18.13],
	     ['15 m', 21, 21.45, 21.06, 21.074, 21.285],
	     ['12 m', 24.89, 24.99, 24.906, 24.915, 24.95],
	     ['10 m', 28, 29.7, 28.06, 28.074, 28.36],
	     ['6 m', 50, 52, 50.09, 50.313, 50.15]])
	band(H, n, a, b, a < 10 ? 'LSB' : 'USB', .1, 'World', '', [
		at(cw, 'CW', 'CW'), ...ft8 ? [at(ft8, 'FT8', 'USB')] : [],
		...ssb ? [at(ssb, 'SSB', n === '60 m' ? 'USB' : undefined)] : []
	]);
band(H, '10 m FM', 29.51, 29.7, 'FM', 10, 'World', '',
     [at(29.6, 'FM calling')]);
band(H, '4 m', 70, 70.5, 'FM', 12.5, 'Europe', '', [
	at(70.2, 'SSB calling', 'USB'), at(70.45, 'FM calling'),
	at(70.154, 'FT8', 'USB')
]);
band(H, '2 m: CW, SSB, data', 144, 144.8, 'USB', .5, 'World', '', [
	at(144.05, 'CW calling', 'CW'), at(144.174, 'FT8'),
	at(144.3, 'SSB calling'), at(144.5, 'SSTV'), at(144.6, 'Data')
]);
band(H, '2 m: beacons', 144.4, 144.49, 'CW', .5, 'Europe', '');
band(H, '2 m: FM simplex', 145.194, 145.594, 'FM', 12.5, 'Europe', '',
     raster(145.2125, 145.5875, 12.5)
	     .map(c => [c[0], {
			  145.375: 'Digital calling 145.375',
			  145.5: 'FM calling 145.5'
		  }[c[1]] || c[1]]));
band(H, '2 m: repeaters', 145.575, 145.7935, 'FM', 12.5, 'Europe', '',
     raster(145.575, 145.7875, 12.5));
band(H, '2 m: data', 144.794, 144.99, 'FM', 12.5, 'Europe', 'Data.',
     [at(144.8, 'APRS'), ...raster(144.8125, 144.8625, 12.5)]);
band(H, '2 m: USA', 144, 148, 'FM', 5, 'USA', '', [
	at(144.2, 'SSB calling', 'USB'), at(144.39, 'APRS'),
	at(146.52, 'FM calling')
]);
band(S, 'Amateur satellites 145.8-146', 145.794, 146, 'FM', 5, 'World', '', [
	at(145.8, 'ISS voice and pictures'),
	at(145.825, 'ISS and others, APRS'), at(145.9, 'Diwata-2'),
	at(145.96, 'AO-91')
]);
band(H, '1.25 m', 222, 225, 'FM', 20, 'Americas', '',
     [at(223.5, 'FM calling')]);
band(H, '23 cm', 1240, 1300, 'FM', 25, 'World', '', [
	at(1296.2, 'SSB calling', 'USB'), at(1297.5, 'FM calling'),
	at(1297.725, 'Digital voice calling'), at(1296.5, 'SSTV')
]);
band(H, '33 cm', 902, 928, 'FM', 25, 'USA', '',
     [at(902.1, 'SSB calling', 'USB'), at(927.5, 'FM calling')]);

/* The 40 CB channels. The 10 kHz raster has gaps, 23 to 25 are not in order. */
const CB = [
	26.965, 26.975, 26.985, 27.005, 27.015, 27.025, 27.035, 27.055,
	27.065, 27.075, 27.085, 27.105, 27.115, 27.125, 27.135, 27.155,
	27.165, 27.175, 27.185, 27.205, 27.215, 27.225, 27.255, 27.235,
	27.245, 27.265, 27.275, 27.285, 27.295, 27.305, 27.315, 27.325,
	27.335, 27.345, 27.355, 27.365, 27.375, 27.385, 27.395, 27.405
];
band(W, 'CB radio', 26.96, 27.41, 'FM', 10, 'World',
     '9: emergency. 19: road. USA: AM.', CB.map((f, i) => [f, String(i + 1)]));
band(W, 'CB radio, extra channels', 26.56, 26.96, 'FM', 10, 'Germany, Czechia',
     '', seq('', 26.565, 10, 40, 41));
band(W, 'CB radio UK', 27.6, 27.996, 'FM', 10, 'UK', '',
     seq('', 27.60125, 10, 40));
band(W, 'Hunting 31 MHz', 30.925, 31.375, 'FM', 10,
     'Sweden, Norway, Denmark, Finland', 'Channels differ by country.');
band(W, 'Hunting 155 MHz', 155.3875, 156.0125, 'FM', 25, 'Sweden',
     'Channel numbers differ by manufacturer.',
     [155.4, 155.425, 155.45, 155.475, 155.5, 155.525,
      156].map(f => [f, String(f)]));
band(W, 'Freenet', 149.0125, 149.125, 'FM', 12.5, 'Germany', '', [
	149.025, 149.0375, 149.05, 149.0875, 149.1, 149.1125
].map((f, i) => [f, String(i + 1)]));
band(W, 'MURS', 151.81, 154.61, 'FM', 20, 'USA', '',
     [151.82, 151.88, 151.94, 154.57, 154.6].map((f, i) => [f, String(i + 1)]));
band(M, 'Aircraft and shipping, short wave', 2.1, 22, 'USB', 1, 'World', '', [
	at(2.182, 'Sea distress'), at(3.023, 'Rescue'), at(5.68, 'Rescue'),
	at(5.505, 'Shannon weather'), at(3.413, 'Shannon weather, night'),
	at(8.957, 'Shannon weather, day'), at(13.264, 'Shannon weather, day'),
	at(5.45, 'RAF weather'), at(11.253, 'RAF weather'),
	at(4.724, 'US Air Force'), at(8.992, 'US Air Force'),
	at(11.175, 'US Air Force'), at(15.016, 'US Air Force'),
	at(2.1875, 'Distress, data'), at(8.4145, 'Distress, data')
]);
band(G, 'Time signals, short wave', 2.4, 25.1, 'AM', 1, 'World', '', [
	at(2.5, 'WWV'), at(5, 'WWV'), at(10, 'WWV'), at(15, 'WWV'),
	at(20, 'WWV'), at(4.996, 'RWM Moscow', 'CW'),
	at(9.996, 'RWM Moscow', 'CW'), at(14.996, 'RWM Moscow', 'CW'),
	at(3.33, 'CHU Canada', 'USB'), at(7.85, 'CHU Canada', 'USB'),
	at(14.67, 'CHU Canada', 'USB')
]);
band(R, 'FM radio', 87.5, 108, 'FM', 100, 'World',
     'Requires a wider FM filter than available.', raster(87.5, 108, 500));
band(G, 'Air navigation (VOR, ILS)', 108, 117.975, 'AM', 50, 'World',
     'Morse identifiers.');
band(M, 'Copenhagen and Malmo airports', 118, 136.992, 'AM', 8.333,
     'Denmark, Sweden', 'Tower, approach and ATIS.', [
	     at(118.1, 'EKCH Tower, arrivals'),
	     at(118.45, 'EKCH Approach (Kastrup Arrival)'),
	     at(118.575, 'EKCH Tower, maneuvering area'),
	     at(118.7, 'EKCH Tower, VFR in CTR'),
	     at(119.35, 'EKCH Tower, departures'),
	     at(119.8, 'EKCH Copenhagen Approach'),
	     at(119.9, 'EKCH Clearance delivery'),
	     at(120.2, 'EKCH Final'),
	     at(120.25, 'EKCH Departure'),
	     at(121.625, 'EKCH Apron, arrivals'),
	     at(121.725, 'EKCH Apron, extra (not H24)'),
	     at(121.825, 'EKCH Tower, short range'),
	     at(121.9, 'EKCH Apron, pushback and taxi'),
	     at(122.75, 'EKCH ATIS arrival'),
	     at(122.85, 'EKCH ATIS departure'),
	     at(123.4, 'EKCH De-icing, TWY A lanes 1+2'),
	     at(124.975, 'EKCH Departure'),
	     at(130.65, 'EKCH De-icing, TWY A lane 3'),
	     at(131.65, 'EKCH De-icing, TWY B'),
	     at(131.975, 'EKCH De-icing, TWY V'),
	     at(118.8, 'ESMS Tower'),
	     at(121.7, 'ESMS Tower, secondary (not H24)'),
	     at(129.275, 'ESMS ATIS'),
	     at(135.125, 'ESMS Malmo Control (unconfirmed)'),
	     at(135.9, 'ESMS Malmo Control (unconfirmed)')
     ]);
band(M, 'Aircraft voice', 118, 136.992, 'AM', 8.333, 'World',
     'Towers, approach, en route.', [
	     at(121.5, 'Emergency'), at(123.1, 'Rescue'),
	     at(123.45, 'Air to air, oceanic')
     ]);
band(M, 'Aircraft data', 131.4, 136.992, 'AM', 25, 'World',
     'Data. ACARS and VDL2.', [
	     at(131.525, 'ACARS Europe'), at(131.725, 'ACARS Europe'),
	     at(131.825, 'ACARS Europe'), at(131.55, 'ACARS'),
	     at(136.975, 'VDL2')
     ]);
band(S, 'Weather satellites', 137, 138, 'FM', 5, 'World',
     'Data. NOAA 15, 18 and 19 are decommissioned.',
     [at(137.1, 'Meteor-M'), at(137.9, 'Meteor-M')]);

/* Marine simplex channels: same frequency for ship and coast station. */
const simplex = [
	6,  8,	9,  10, 11, 12, 13, 14, 15, 16, 17,
	67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77
];
band(M, 'Marine VHF', 156.0125, 157.4375, 'FM', 25, 'World',
     '16: distress and calling. 70: digital selective calling. Coast stations transmit 4.6 MHz higher on duplex channels.',
     [
	     ...Array.from({length: 28}, (_, i) => i + 1),
	     ...Array.from({length: 29}, (_, i) => i + 60)
     ].map(n => [+(n < 60 ? 156 + n * .05 : 156.025 + (n - 60) * .05)
			  .toFixed(3),
		 n === 16 ? '16 distress' : String(n)]));
band(M, 'Marine VHF, coast stations', 160.6125, 162.0375, 'FM', 25, 'World', '',
     [
	     ...Array.from({length: 28}, (_, i) => i + 1),
	     ...Array.from({length: 29}, (_, i) => i + 60)
     ].filter(n => !simplex.includes(n))
	     .map(n => [+(n < 60 ? 160.6 + n * .05 : 160.625 + (n - 60) * .05)
				 .toFixed(3),
			n === 87	 ? 'AIS 1' :
				n === 88 ? 'AIS 2' :
					   String(n)]));
band(D, 'Weather radio', 162.39, 162.56, 'FM', 25, 'USA, Canada', '', [
	at(162.55, 'WX1'), at(162.4, 'WX2'), at(162.475, 'WX3'),
	at(162.425, 'WX4'), at(162.45, 'WX5'), at(162.5, 'WX6'),
	at(162.525, 'WX7')
]);

/* Center frequencies of the DAB blocks 5A to 13F. */
const DAB = [
	174.928, 176.64,  178.352, 180.064, 181.936, 183.648, 185.36, 187.072,
	188.928, 190.64,  192.352, 194.064, 195.936, 197.648, 199.36, 201.072,
	202.928, 204.64,  206.352, 208.064, 209.936, 211.648, 213.36, 215.072,
	216.928, 218.64,  220.352, 222.064, 223.936, 225.648, 227.36, 229.072,
	230.784, 232.496, 234.208, 235.776, 237.488, 239.2
];
band(R, 'DAB digital radio', 174, 240, 'FM', 1712, 'Europe, Australia', 'Data.',
     DAB.map((f, i) => [f,
			i < 32 ? (5 + (i >> 2)) + 'ABCD'[i % 4] :
				 '13' +
					'ABCDEF'[i - 32]]));
band(M, 'Military aircraft, lower part', 225, 363, 'AM', 25, 'World', '',
     [at(243, 'Emergency'), at(282.8, 'Rescue')]);
band(D, '315 MHz remotes', 314.9, 315.1, 'AM', 5, 'Americas, Asia', 'Data.',
     [at(315, 'Car keys')]);
band(G, 'ILS glide path', 328.6, 335.4, 'AM', 150, 'World', '');
band(R, 'TV channels', 492, 694, 'FM', 8000, 'Europe',
     'Data. Also wireless microphones.', seq('', 498, 8000, 25, 24));
band(T, 'Phone towers 700', 758, 788, 'FM', 5000, 'Europe', 'Data. Band 28.',
     raster(760.5, 785.5, 5000));
band(T, 'Phone towers 800 (band 20)', 791, 821, 'FM', 5000, 'Europe', 'Data.',
     raster(793.5, 818.5, 5000));
band(T, 'Phone towers 850 (band 5)', 869, 894, 'FM', 5000, 'Americas, Asia',
     'Data.');
band(R, 'Wireless microphones 863', 863, 865, 'FM', 25, 'Europe',
     'Also headphones.', [
	     at(863.1, '863.1'), at(863.5, '863.5'), at(864.1, '864.1'),
	     at(864.5, '864.5'), at(864.9, '864.9')
     ]);
band(D, '868 MHz sensors and LoRa', 865, 870, 'AM', 25, 'Europe',
     'Data. Alarms, meters, smart home.', [
	     at(868.1, 'LoRaWAN 1'), at(868.3, 'LoRaWAN 2'),
	     at(868.5, 'LoRaWAN 3'), at(868.42, 'Z-Wave'),
	     at(868.95, 'Water and heat meters'),
	     at(869.525, 'Meshtastic, LoRaWAN down')
     ]);
band(D, '915 MHz sensors and LoRa', 902, 928, 'AM', 200, 'Americas, Australia',
     'Data.', [at(915, 'Middle'), at(906.875, 'Meshtastic USA')]);
band(P, 'Railway radio GSM-R', 921, 925, 'FM', 200, 'Europe', 'Data.');
band(T, 'Phone towers 900 (band 8)', 925, 960, 'FM', 200,
     'Europe, Asia, Africa', 'Data. 2G, 3G, 4G.', raster(927.5, 957.5, 5000));
band(P, 'Pagers 900', 929, 932, 'FM', 25, 'USA', 'Data.');
band(G, 'Aircraft position (ADS-B)', 1089, 1091, 'AM', 1000, 'World',
     'Data. Decoded by the ADS-B panel.', [at(1090, 'All airliners')]);
band(G, 'Secondary radar interrogation', 1029, 1031, 'AM', 1000, 'World', 'Data.',
     [at(1030, 'Ground to aircraft')]);
band(G, 'Distance measuring (DME, TACAN)', 960, 1215, 'AM', 1000, 'World',
     'Pulse pairs.');
band(G, 'Satellite navigation', 1164, 1610, 'FM', 1000, 'World',
     'Data. Below the noise floor, not decoded.', [
	     at(1575.42, 'GPS L1, Galileo E1'), at(1227.6, 'GPS L2'),
	     at(1176.45, 'GPS L5, Galileo E5a'), at(1602, 'Glonass L1'),
	     at(1561.098, 'BeiDou B1')
     ]);
band(G, 'Long range radar', 1215, 1400, 'AM', 1000, 'World', '');
band(S, 'Hydrogen line', 1420, 1421, 'USB', 1, 'World',
     'Emission of the Milky Way. Requires a dish and long integration.', [at(1420.4058, 'Hydrogen')]);
band(S, 'Inmarsat, Iridium', 1525, 1626.5, 'FM', 10, 'World', 'Data.',
     [at(1541.45, 'Safety messages'), at(1626.27, 'Iridium ring alert')]);
band(S, 'Weather satellites, high resolution', 1670, 1710, 'FM', 1000, 'World',
     'Data. Requires a dish.',
     [at(1694.1, 'GOES HRIT'), at(1701.3, 'MetOp'), at(1700, 'Meteor-M')]);
band(D, 'Weather balloons 1680', 1668, 1690, 'FM', 1000, 'USA', 'Data.',
     [at(1680, '1680')]);
band(T, 'Phones 1800, uplink (band 3)', 1710, 1785, 'FM', 5000, 'World',
     'Data.');
