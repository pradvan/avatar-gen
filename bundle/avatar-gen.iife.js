var AvatarGen = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// \0rolldown/runtime.js
	var __defProp = Object.defineProperty;
	var __exportAll = (all, no_symbols) => {
		let target = {};
		for (var name in all) __defProp(target, name, {
			get: all[name],
			enumerable: true
		});
		if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
		return target;
	};
	var face_templates_default = {
		version: "1.0",
		description: "Face shape templates and feature placement configurations for portraits",
		templates: {
			"round": {
				"jawCurve": "round",
				"widthRatio": .7,
				"heightRatio": .55,
				"foreheadHeight": .18,
				"chinLength": .12
			},
			"square": {
				"jawCurve": "square",
				"widthRatio": .72,
				"heightRatio": .58,
				"foreheadHeight": .16,
				"chinLength": .1
			},
			"pointed": {
				"jawCurve": "pointed",
				"widthRatio": .65,
				"heightRatio": .6,
				"foreheadHeight": .2,
				"chinLength": .18
			},
			"oval": {
				"jawCurve": "oval",
				"widthRatio": .62,
				"heightRatio": .58,
				"foreheadHeight": .2,
				"chinLength": .14
			}
		},
		featurePlacements: {
			"round": {
				"eyeY": .38,
				"eyeSpacing": 12,
				"eyeSize": 4,
				"noseY": .55,
				"noseWidth": 3,
				"mouthY": .74,
				"mouthWidth": 6,
				"earY": .4
			},
			"square": {
				"eyeY": .33,
				"eyeSpacing": 12,
				"eyeSize": 4,
				"noseY": .55,
				"noseWidth": 3,
				"mouthY": .76,
				"mouthWidth": 7,
				"earY": .4
			},
			"pointed": {
				"eyeY": .32,
				"eyeSpacing": 10,
				"eyeSize": 4,
				"noseY": .55,
				"noseWidth": 3,
				"mouthY": .76,
				"mouthWidth": 5,
				"earY": .4
			},
			"oval": {
				"eyeY": .35,
				"eyeSpacing": 10,
				"eyeSize": 4,
				"noseY": .55,
				"noseWidth": 3,
				"mouthY": .76,
				"mouthWidth": 6,
				"earY": .4
			}
		},
		defaultFeaturePlacement: {
			"eyeY": .35,
			"eyeSpacing": 10,
			"eyeSize": 4,
			"noseY": .55,
			"noseWidth": 3,
			"mouthY": .76,
			"mouthWidth": 6,
			"earY": .4
		}
	};
	var job_configs_default = {
		version: "1.1",
		description: "Job-specific portrait configuration pools for NPCs",
		jobs: {
			"pirate": {
				"hatPool": [
					"bandana",
					"tricorn",
					"none",
					"hood",
					"cowboy",
					"headband"
				],
				"facialHairPool": [
					"full_beard",
					"stubble",
					"goatee",
					"mutton_chops",
					"handlebar",
					"van_dyke"
				],
				"accessoryPool": [
					"eyepatch",
					"earring",
					"scar",
					"none",
					"cigar",
					"necklace"
				],
				"clothingPool": [
					"coat",
					"vest",
					"jacket",
					"hoodie",
					"vneck"
				],
				"clothingPaletteKey": "pirate_red",
				"professionCategory": "combat"
			},
			"bounty_hunter": {
				"hatPool": [
					"helmet",
					"hood",
					"none",
					"cap",
					"ushanka",
					"visor_hat"
				],
				"facialHairPool": [
					"stubble",
					"goatee",
					"none",
					"mustache",
					"chinstrap",
					"soul_patch"
				],
				"accessoryPool": [
					"scar",
					"cybernetic",
					"glasses",
					"none",
					"visor",
					"shades"
				],
				"clothingPool": [
					"armor",
					"jacket",
					"coat",
					"turtleneck"
				],
				"clothingPaletteKey": "hunter_leather",
				"professionCategory": "combat"
			},
			"patrol_guard": {
				"hatPool": [
					"helmet",
					"cap",
					"none",
					"beret",
					"pilot_cap"
				],
				"facialHairPool": [
					"none",
					"mustache",
					"stubble",
					"handlebar"
				],
				"accessoryPool": [
					"none",
					"glasses",
					"visor"
				],
				"clothingPool": [
					"uniform",
					"armor",
					"turtleneck"
				],
				"clothingPaletteKey": "military_blue",
				"professionCategory": "combat"
			},
			"escort": {
				"hatPool": [
					"helmet",
					"cap",
					"none",
					"beret"
				],
				"facialHairPool": [
					"stubble",
					"none",
					"goatee",
					"soul_patch"
				],
				"accessoryPool": [
					"glasses",
					"none",
					"scar",
					"visor"
				],
				"clothingPool": [
					"armor",
					"uniform",
					"jacket",
					"turtleneck"
				],
				"clothingPaletteKey": "military_gray",
				"professionCategory": "combat"
			},
			"trader": {
				"hatPool": [
					"fedora",
					"cap",
					"none",
					"bowler",
					"top_hat"
				],
				"facialHairPool": [
					"mustache",
					"none",
					"goatee",
					"stubble",
					"handlebar",
					"van_dyke"
				],
				"accessoryPool": [
					"glasses",
					"none",
					"earring",
					"monocle",
					"necklace"
				],
				"clothingPool": [
					"vest",
					"jacket",
					"casual",
					"buttonup",
					"tshirt"
				],
				"clothingPaletteKey": "civilian_brown",
				"professionCategory": "economic"
			},
			"miner": {
				"hatPool": [
					"hardhat",
					"cap",
					"goggles_up",
					"bandana",
					"ushanka"
				],
				"facialHairPool": [
					"stubble",
					"full_beard",
					"none",
					"chinstrap"
				],
				"accessoryPool": [
					"goggles",
					"none",
					"scar",
					"mask"
				],
				"clothingPool": [
					"jumpsuit",
					"tank",
					"vest",
					"overalls",
					"tshirt"
				],
				"clothingPaletteKey": "miner_orange",
				"professionCategory": "economic"
			},
			"salvager": {
				"hatPool": [
					"cap",
					"goggles_up",
					"bandana",
					"none",
					"hardhat"
				],
				"facialHairPool": [
					"stubble",
					"goatee",
					"none",
					"chinstrap"
				],
				"accessoryPool": [
					"goggles",
					"mask",
					"none",
					"scar"
				],
				"clothingPool": [
					"jumpsuit",
					"vest",
					"jacket",
					"overalls",
					"hoodie"
				],
				"clothingPaletteKey": "civilian_green",
				"professionCategory": "economic"
			},
			"smuggler": {
				"hatPool": [
					"hood",
					"cap",
					"fedora",
					"none",
					"bowler"
				],
				"facialHairPool": [
					"stubble",
					"goatee",
					"none",
					"soul_patch",
					"van_dyke"
				],
				"accessoryPool": [
					"scar",
					"earring",
					"glasses",
					"none",
					"shades",
					"cigar"
				],
				"clothingPool": [
					"jacket",
					"coat",
					"vest",
					"hoodie",
					"turtleneck"
				],
				"clothingPaletteKey": "smuggler_dark",
				"professionCategory": "economic"
			}
		}
	};
	var name_pools_default = {
		version: "1.2",
		description: "Name generation pools for procedural character portraits",
		firstNamesMale: [
			"Zane",
			"Marcus",
			"Viktor",
			"Cole",
			"Jasper",
			"Drake",
			"Felix",
			"Owen",
			"Silas",
			"Axel",
			"Reed",
			"Flynn",
			"Nash",
			"Brock",
			"Kane",
			"Rex",
			"Troy",
			"Wade",
			"Blaine",
			"Dex",
			"Jax",
			"Orion",
			"Kade",
			"Ryder",
			"Dante",
			"Colt",
			"Zeke",
			"Milo",
			"Gage",
			"Knox",
			"Beckett",
			"Easton",
			"Atlas",
			"Maverick",
			"Phoenix",
			"Roman",
			"Gunner",
			"Crew",
			"Cash",
			"Ace",
			"Holt",
			"Slade",
			"Finn",
			"Jett",
			"Ronan",
			"Cyrus",
			"Thane",
			"Vex",
			"Gideon",
			"Cade",
			"Ryker",
			"Stone",
			"Archer",
			"Bodhi",
			"Kai",
			"Leo",
			"Hugo",
			"Ivan",
			"Nero",
			"Titus",
			"Bear",
			"Wolf",
			"Hawk",
			"Buck",
			"Fox",
			"Moose",
			"Badger",
			"Falcon",
			"Cougar",
			"Panther",
			"Butch",
			"Chunk",
			"Biff",
			"Cletus",
			"Gus",
			"Hank",
			"Earl",
			"Bubba",
			"Cooter",
			"Skeeter",
			"Beef",
			"Tank",
			"Brick",
			"Sledge",
			"Turbo",
			"Nitro",
			"Blaster",
			"Crunch",
			"Ruckus",
			"Chaos"
		],
		firstNamesFemale: [
			"Nova",
			"Kira",
			"Maya",
			"Jade",
			"Luna",
			"Zara",
			"Iris",
			"Vera",
			"Nyx",
			"Freya",
			"Quinn",
			"Sage",
			"Echo",
			"Vega",
			"Lyra",
			"Cleo",
			"Blair",
			"Juno",
			"Skye",
			"Raven",
			"Seren",
			"Mira",
			"Thea",
			"Ember",
			"Wren",
			"Piper",
			"Harlow",
			"Astrid",
			"Celeste",
			"Daria",
			"Elara",
			"Faye",
			"Gemma",
			"Hana",
			"Ivy",
			"Jinx",
			"Kaya",
			"Lexi",
			"Maeve",
			"Nia",
			"Opal",
			"Pearl",
			"Rio",
			"Sable",
			"Talia",
			"Uma",
			"Vesper",
			"Winter",
			"Xena",
			"Yara",
			"Zelda",
			"Aurora",
			"Briar",
			"Cass",
			"Delta",
			"Eden",
			"Flux",
			"Gwen",
			"Haven",
			"Indigo",
			"Bunny",
			"Kitty",
			"Foxy",
			"Birdie",
			"Doe",
			"Cricket",
			"Sparrow",
			"Finch",
			"Starling",
			"Otter",
			"Peaches",
			"Candy",
			"Babs",
			"Dixie",
			"Dolly",
			"Flo",
			"Midge",
			"Trudy",
			"Velma",
			"Beulah",
			"Bliss",
			"Glitter",
			"Dazzle",
			"Sparkle",
			"Twinkle",
			"Fizz",
			"Pixie",
			"Jinx",
			"Hex",
			"Chaos"
		],
		lastNames: [
			"Vance",
			"Kross",
			"Wolfe",
			"Stone",
			"Drake",
			"Stark",
			"Cross",
			"Steel",
			"Black",
			"Frost",
			"Blaze",
			"Storm",
			"Crane",
			"Thorn",
			"Pike",
			"Marsh",
			"Vale",
			"Ridge",
			"Shaw",
			"Webb",
			"Hawk",
			"Rowe",
			"Vex",
			"Caine",
			"Mercer",
			"Ash",
			"Nova",
			"Graves",
			"Locke",
			"Reyes",
			"Quinn",
			"Knox",
			"Steele",
			"Cole",
			"West",
			"North",
			"Hayes",
			"Brooks",
			"Rivers",
			"Fox",
			"Pierce",
			"Kane",
			"Reece",
			"Sloane",
			"Ward",
			"Chase",
			"Banks",
			"Lane",
			"Holt",
			"Reed",
			"Archer",
			"Vaughn",
			"Saxon",
			"Ryder",
			"Vega",
			"Cruz",
			"Sinclair",
			"Monroe",
			"Sterling",
			"Novak",
			"Blackwood",
			"Ashford",
			"Stryker",
			"Voss",
			"Kessler",
			"Thorne",
			"Raven",
			"Falco",
			"Orion",
			"Zenith",
			"Badger",
			"Otter",
			"Ferret",
			"Weasel",
			"Marten",
			"Beaver",
			"Possum",
			"Raccoon",
			"Skunk",
			"Moose",
			"Bear",
			"Wolf",
			"Lynx",
			"Bobcat",
			"Panther",
			"Cougar",
			"Falcon",
			"Eagle",
			"Osprey",
			"Condor",
			"McFly",
			"Dangles",
			"Bonkers",
			"Waffles",
			"Pickles",
			"Noodles",
			"Biscuits",
			"Crumbs",
			"Chunks",
			"Spud",
			"Thunders",
			"Kaboom",
			"Mayhem",
			"Ruckus",
			"Havoc",
			"Bedlam",
			"Calamity",
			"Disaster",
			"Fiasco",
			"Shambles",
			"Buttsworth",
			"Fartington",
			"Wigglebottom",
			"Snortface",
			"Bumstead",
			"Dorkmeyer",
			"Goofball",
			"Dimwit",
			"Bonehead",
			"Schmuck"
		]
	};
	var procedural_config_default = {
		version: "1.0",
		description: "Procedural generation configuration and probability weights for portraits",
		portraitSize: 64,
		portraitCenterX: 32,
		portraitCenterY: 32,
		faceBounds: {
			"top": 14,
			"bottom": 48,
			"left": 18,
			"right": 46
		},
		headBounds: {
			"top": 8,
			"hairTop": 4
		},
		bodyBounds: {
			"top": 46,
			"bottom": 64
		},
		genderDistribution: {
			"male": .45,
			"female": .45,
			"androgynous": .1
		},
		accessoryChances: {
			"earring": .25,
			"scar": .15,
			"glasses": .2,
			"eyepatch": .05,
			"cybernetic": .1,
			"goggles": .15,
			"mask": .08
		},
		headwearChance: .7,
		noseTypes: [
			"small",
			"medium",
			"large",
			"wide",
			"narrow"
		],
		genderHairPools: {
			"male": [
				"short",
				"bald",
				"shaved",
				"buzz",
				"slicked",
				"spiky",
				"mohawk",
				"medium",
				"afro",
				"undercut",
				"mullet",
				"pompadour",
				"bob",
				"long",
				"wavy"
			],
			"female": [
				"long",
				"medium",
				"ponytail",
				"short",
				"curly",
				"shaved",
				"wavy",
				"afro",
				"undercut",
				"bob",
				"bun",
				"pigtails",
				"mullet",
				"pompadour"
			],
			"androgynous": [
				"short",
				"medium",
				"slicked",
				"spiky",
				"long",
				"shaved",
				"buzz",
				"wavy",
				"undercut",
				"bob",
				"bun",
				"mullet",
				"pigtails",
				"pompadour",
				"afro"
			]
		},
		genderFacialHairPools: {
			"male": [
				"stubble",
				"goatee",
				"full_beard",
				"mustache",
				"none",
				"mutton_chops",
				"soul_patch",
				"van_dyke",
				"handlebar",
				"chinstrap"
			],
			"female": ["none"],
			"androgynous": [
				"none",
				"stubble",
				"soul_patch",
				"mustache"
			]
		},
		skinToneWeights: {
			"pale": 1,
			"light": 1.2,
			"medium": 1.5,
			"tan": 1.2,
			"dark": 1,
			"deep": .8
		},
		hairColorWeights: {
			"black": 2,
			"brown": 2.5,
			"auburn": 1,
			"blonde": 1.5,
			"ginger": .6,
			"gray": .8,
			"white": .3,
			"cyan": .15,
			"purple": .1,
			"pink": .1
		},
		eyeColorWeights: {
			"brown": 3,
			"blue": 1.5,
			"green": 1,
			"hazel": 1,
			"gray": .5,
			"red": .1,
			"gold": .1,
			"cybernetic": .15
		}
	};
	var color_palettes_default = {
		version: "1.0",
		description: "Color palettes for procedural character portrait generation with multiple shading levels",
		skinPalettes: {
			"pale": {
				"highlight": "#ffeedf",
				"base": "#eeddcc",
				"shadow": "#ccaa99",
				"deep": "#aa8877",
				"outline": "#664433"
			},
			"fair": {
				"highlight": "#ffe8d4",
				"base": "#ecd3ba",
				"shadow": "#cca88c",
				"deep": "#a68066",
				"outline": "#63412c"
			},
			"light": {
				"highlight": "#ffe0c8",
				"base": "#e8c8a8",
				"shadow": "#c8a080",
				"deep": "#a07858",
				"outline": "#604830"
			},
			"olive": {
				"highlight": "#e4c8a0",
				"base": "#d0b088",
				"shadow": "#b08c64",
				"deep": "#8a6a48",
				"outline": "#54402a"
			},
			"medium": {
				"highlight": "#ddb088",
				"base": "#c89868",
				"shadow": "#a87848",
				"deep": "#885830",
				"outline": "#503018"
			},
			"tan": {
				"highlight": "#c89058",
				"base": "#a87040",
				"shadow": "#885028",
				"deep": "#683818",
				"outline": "#402008"
			},
			"brown": {
				"highlight": "#a87850",
				"base": "#8a5c34",
				"shadow": "#6c4420",
				"deep": "#503014",
				"outline": "#301c08"
			},
			"dark": {
				"highlight": "#906040",
				"base": "#704828",
				"shadow": "#583818",
				"deep": "#402810",
				"outline": "#281808"
			},
			"deep": {
				"highlight": "#704030",
				"base": "#583020",
				"shadow": "#402018",
				"deep": "#301010",
				"outline": "#200808"
			}
		},
		hairPalettes: {
			"black": {
				"highlight": "#484848",
				"base": "#282828",
				"shadow": "#181818",
				"outline": "#080808"
			},
			"brown": {
				"highlight": "#907050",
				"base": "#685030",
				"shadow": "#483820",
				"outline": "#282010"
			},
			"auburn": {
				"highlight": "#b06840",
				"base": "#884828",
				"shadow": "#683018",
				"outline": "#401808"
			},
			"blonde": {
				"highlight": "#f8e8a0",
				"base": "#d8c878",
				"shadow": "#b8a858",
				"outline": "#887830"
			},
			"ginger": {
				"highlight": "#f8a050",
				"base": "#d87830",
				"shadow": "#a85820",
				"outline": "#783810"
			},
			"gray": {
				"highlight": "#c0c0c0",
				"base": "#909090",
				"shadow": "#606060",
				"outline": "#383838"
			},
			"white": {
				"highlight": "#ffffff",
				"base": "#e0e0e0",
				"shadow": "#b0b0b0",
				"outline": "#707070"
			},
			"cyan": {
				"highlight": "#80f8f8",
				"base": "#40d8d8",
				"shadow": "#20a8a8",
				"outline": "#106060"
			},
			"purple": {
				"highlight": "#d080f8",
				"base": "#a848d8",
				"shadow": "#7828a8",
				"outline": "#481060"
			},
			"pink": {
				"highlight": "#f8a0c8",
				"base": "#d86898",
				"shadow": "#a84068",
				"outline": "#682040"
			},
			"red": {
				"highlight": "#e05848",
				"base": "#b03028",
				"shadow": "#801c18",
				"outline": "#500c08"
			},
			"blue": {
				"highlight": "#6888d8",
				"base": "#3a5ab0",
				"shadow": "#284080",
				"outline": "#142048"
			}
		},
		eyePalettes: {
			"brown": {
				"iris": "#684830",
				"pupil": "#201008",
				"highlight": "#ffffff",
				"sclera": "#f0e8e0"
			},
			"blue": {
				"iris": "#4888c8",
				"pupil": "#103050",
				"highlight": "#ffffff",
				"sclera": "#f0f0f8"
			},
			"green": {
				"iris": "#408848",
				"pupil": "#103010",
				"highlight": "#ffffff",
				"sclera": "#f0f8f0"
			},
			"hazel": {
				"iris": "#888040",
				"pupil": "#302810",
				"highlight": "#ffffff",
				"sclera": "#f0e8e0"
			},
			"gray": {
				"iris": "#787888",
				"pupil": "#303040",
				"highlight": "#ffffff",
				"sclera": "#f0f0f0"
			},
			"red": {
				"iris": "#c83030",
				"pupil": "#500808",
				"highlight": "#f8a0a0",
				"sclera": "#f0e0e0"
			},
			"gold": {
				"iris": "#d8a830",
				"pupil": "#604008",
				"highlight": "#f8f0a0",
				"sclera": "#f8f0e0"
			},
			"amber": {
				"iris": "#d88828",
				"pupil": "#502808",
				"highlight": "#f8d8a0",
				"sclera": "#f8f0e0"
			},
			"cybernetic": {
				"iris": "#00f8f8",
				"pupil": "#004848",
				"highlight": "#a0f8f8",
				"sclera": "#102020"
			}
		},
		clothingPalettes: {
			"pirate_red": {
				"primary": "#882828",
				"secondary": "#583030",
				"accent": "#d8a040",
				"outline": "#301010"
			},
			"pirate_black": {
				"primary": "#282828",
				"secondary": "#404040",
				"accent": "#c89030",
				"outline": "#101010"
			},
			"pirate_brown": {
				"primary": "#5c4030",
				"secondary": "#403028",
				"accent": "#b89050",
				"outline": "#201810"
			},
			"military_blue": {
				"primary": "#384858",
				"secondary": "#506070",
				"accent": "#909090",
				"outline": "#182028"
			},
			"military_gray": {
				"primary": "#505050",
				"secondary": "#686868",
				"accent": "#a0a0a0",
				"outline": "#282828"
			},
			"civilian_brown": {
				"primary": "#584840",
				"secondary": "#706858",
				"accent": "#988878",
				"outline": "#302820"
			},
			"civilian_blue": {
				"primary": "#405868",
				"secondary": "#587080",
				"accent": "#8098a8",
				"outline": "#203040"
			},
			"civilian_green": {
				"primary": "#405840",
				"secondary": "#587058",
				"accent": "#809878",
				"outline": "#203020"
			},
			"miner_orange": {
				"primary": "#b87030",
				"secondary": "#886028",
				"accent": "#f8a048",
				"outline": "#503010"
			},
			"miner_yellow": {
				"primary": "#a8a030",
				"secondary": "#808028",
				"accent": "#d8d048",
				"outline": "#404008"
			},
			"smuggler_dark": {
				"primary": "#303038",
				"secondary": "#484850",
				"accent": "#686870",
				"outline": "#181820"
			},
			"hunter_leather": {
				"primary": "#604838",
				"secondary": "#483830",
				"accent": "#907058",
				"outline": "#282018"
			},
			"neutral": {
				"primary": "#585858",
				"secondary": "#707070",
				"accent": "#909090",
				"outline": "#303030"
			},
			"faction_settlers": {
				"primary": "#2e5a38",
				"secondary": "#3d6e48",
				"accent": "#6ecf7a",
				"outline": "#14301c"
			},
			"faction_settlers_b": {
				"primary": "#4a5430",
				"secondary": "#5c6840",
				"accent": "#b8c86a",
				"outline": "#2a3014"
			},
			"faction_corp": {
				"primary": "#243c54",
				"secondary": "#2e4e6c",
				"accent": "#3d8fd4",
				"outline": "#0c2234"
			},
			"faction_corp_b": {
				"primary": "#2a3458",
				"secondary": "#384878",
				"accent": "#5a6ec8",
				"outline": "#14182e"
			},
			"faction_pirates": {
				"primary": "#5a2228",
				"secondary": "#6e2c34",
				"accent": "#c83a48",
				"outline": "#2a1014"
			},
			"faction_cult": {
				"primary": "#3a2858",
				"secondary": "#4a3470",
				"accent": "#8a4ec8",
				"outline": "#1a1028"
			},
			"faction_nomads": {
				"primary": "#5a3a18",
				"secondary": "#704820",
				"accent": "#d4893a",
				"outline": "#2a180c"
			},
			"faction_independent": {
				"primary": "#3a4048",
				"secondary": "#4c545c",
				"accent": "#7a8490",
				"outline": "#14161a"
			}
		},
		accessoryPalettes: {
			"leather_brown": {
				"primary": "#6c5040",
				"secondary": "#504030",
				"accent": "#8c7060",
				"outline": "#302820"
			},
			"leather_black": {
				"primary": "#383838",
				"secondary": "#282828",
				"accent": "#505050",
				"outline": "#181818"
			},
			"metal_gray": {
				"primary": "#808080",
				"secondary": "#606060",
				"accent": "#a0a0a0",
				"outline": "#404040"
			},
			"metal_gold": {
				"primary": "#c8a040",
				"secondary": "#a08030",
				"accent": "#e8c060",
				"outline": "#604010"
			},
			"fabric_red": {
				"primary": "#a03030",
				"secondary": "#802020",
				"accent": "#c04040",
				"outline": "#501010"
			},
			"fabric_blue": {
				"primary": "#3050a0",
				"secondary": "#204080",
				"accent": "#4070c0",
				"outline": "#102050"
			},
			"hardhat_yellow": {
				"primary": "#d8c030",
				"secondary": "#b0a028",
				"accent": "#f0d848",
				"outline": "#605010"
			},
			"hardhat_orange": {
				"primary": "#d87030",
				"secondary": "#b05820",
				"accent": "#f89048",
				"outline": "#603010"
			},
			"goggles": {
				"primary": "#484848",
				"secondary": "#303030",
				"accent": "#60b8c8",
				"outline": "#181818"
			}
		},
		backgroundPalettes: {
			"space": {
				"dark": "#0a1018",
				"mid": "#182030",
				"light": "#284050",
				"accent": "#506080"
			},
			"station": {
				"dark": "#181820",
				"mid": "#282838",
				"light": "#404058",
				"accent": "#606080"
			},
			"planet": {
				"dark": "#101810",
				"mid": "#203020",
				"light": "#385038",
				"accent": "#507050"
			}
		},
		professionColors: {
			"combat": {
				"primary": "#ff4444",
				"secondary": "#cc3333",
				"glow": "rgba(255, 68, 68, 0.3)"
			},
			"economic": {
				"primary": "#00ff00",
				"secondary": "#00cc00",
				"glow": "rgba(0, 255, 0, 0.3)"
			}
		}
	};
	var hair_styles_default = {
		version: "1.0",
		description: "Hair style pixel definitions for portrait generation with back, front, and top layer rows",
		styles: /* @__PURE__ */ JSON.parse("{\"shaved\":{\"type\":\"shaved\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"bald\":{\"type\":\"bald\",\"backRows\":[],\"frontRows\":[{\"y\":12,\"xStart\":-13,\"xEnd\":-10},{\"y\":12,\"xStart\":10,\"xEnd\":13},{\"y\":13,\"xStart\":-14,\"xEnd\":-10},{\"y\":13,\"xStart\":10,\"xEnd\":14},{\"y\":14,\"xStart\":-14,\"xEnd\":-11},{\"y\":14,\"xStart\":11,\"xEnd\":14},{\"y\":15,\"xStart\":-14,\"xEnd\":-12},{\"y\":15,\"xStart\":12,\"xEnd\":14}],\"topRows\":[],\"coversEars\":false},\"short\":{\"type\":\"short\",\"backRows\":[],\"frontRows\":[{\"y\":14,\"xStart\":-14,\"xEnd\":-11},{\"y\":14,\"xStart\":11,\"xEnd\":14},{\"y\":15,\"xStart\":-14,\"xEnd\":-12},{\"y\":15,\"xStart\":12,\"xEnd\":14}],\"topRows\":[{\"y\":8,\"xStart\":-8,\"xEnd\":8},{\"y\":9,\"xStart\":-10,\"xEnd\":10},{\"y\":10,\"xStart\":-11,\"xEnd\":11},{\"y\":11,\"xStart\":-12,\"xEnd\":12},{\"y\":12,\"xStart\":-12,\"xEnd\":12},{\"y\":13,\"xStart\":-13,\"xEnd\":13},{\"y\":14,\"xStart\":-13,\"xEnd\":13},{\"y\":15,\"xStart\":-13,\"xEnd\":13},{\"y\":16,\"xStart\":-12,\"xEnd\":12}],\"coversEars\":false},\"medium\":{\"type\":\"medium\",\"backRows\":[],\"frontRows\":[{\"y\":14,\"xStart\":-15,\"xEnd\":-10},{\"y\":14,\"xStart\":10,\"xEnd\":15},{\"y\":15,\"xStart\":-16,\"xEnd\":-10},{\"y\":15,\"xStart\":10,\"xEnd\":16},{\"y\":16,\"xStart\":-16,\"xEnd\":-11},{\"y\":16,\"xStart\":11,\"xEnd\":16},{\"y\":17,\"xStart\":-16,\"xEnd\":-11},{\"y\":17,\"xStart\":11,\"xEnd\":16},{\"y\":18,\"xStart\":-16,\"xEnd\":-12},{\"y\":18,\"xStart\":12,\"xEnd\":16},{\"y\":19,\"xStart\":-16,\"xEnd\":-12},{\"y\":19,\"xStart\":12,\"xEnd\":16},{\"y\":20,\"xStart\":-16,\"xEnd\":-12},{\"y\":20,\"xStart\":12,\"xEnd\":16},{\"y\":21,\"xStart\":-16,\"xEnd\":-12},{\"y\":21,\"xStart\":12,\"xEnd\":16},{\"y\":22,\"xStart\":-16,\"xEnd\":-13},{\"y\":22,\"xStart\":13,\"xEnd\":16},{\"y\":23,\"xStart\":-16,\"xEnd\":-13},{\"y\":23,\"xStart\":13,\"xEnd\":16},{\"y\":24,\"xStart\":-16,\"xEnd\":-13},{\"y\":24,\"xStart\":13,\"xEnd\":16},{\"y\":25,\"xStart\":-16,\"xEnd\":-13},{\"y\":25,\"xStart\":13,\"xEnd\":16},{\"y\":26,\"xStart\":-16,\"xEnd\":-13},{\"y\":26,\"xStart\":13,\"xEnd\":16},{\"y\":27,\"xStart\":-16,\"xEnd\":-13},{\"y\":27,\"xStart\":13,\"xEnd\":16},{\"y\":28,\"xStart\":-16,\"xEnd\":-13},{\"y\":28,\"xStart\":13,\"xEnd\":16},{\"y\":29,\"xStart\":-15,\"xEnd\":-13},{\"y\":29,\"xStart\":13,\"xEnd\":15},{\"y\":30,\"xStart\":-15,\"xEnd\":-13},{\"y\":30,\"xStart\":13,\"xEnd\":15},{\"y\":31,\"xStart\":-15,\"xEnd\":-13},{\"y\":31,\"xStart\":13,\"xEnd\":15},{\"y\":32,\"xStart\":-15,\"xEnd\":-13},{\"y\":32,\"xStart\":13,\"xEnd\":15}],\"topRows\":[{\"y\":6,\"xStart\":-6,\"xEnd\":6},{\"y\":7,\"xStart\":-9,\"xEnd\":9},{\"y\":8,\"xStart\":-10,\"xEnd\":10},{\"y\":9,\"xStart\":-11,\"xEnd\":11},{\"y\":10,\"xStart\":-12,\"xEnd\":12},{\"y\":11,\"xStart\":-13,\"xEnd\":13},{\"y\":12,\"xStart\":-14,\"xEnd\":14},{\"y\":13,\"xStart\":-14,\"xEnd\":14},{\"y\":14,\"xStart\":-14,\"xEnd\":14},{\"y\":15,\"xStart\":-13,\"xEnd\":13},{\"y\":16,\"xStart\":-12,\"xEnd\":12}],\"coversEars\":true},\"long\":{\"type\":\"long\",\"backRows\":[{\"y\":40,\"xStart\":-18,\"xEnd\":-10},{\"y\":40,\"xStart\":10,\"xEnd\":18},{\"y\":41,\"xStart\":-18,\"xEnd\":-9},{\"y\":41,\"xStart\":9,\"xEnd\":18},{\"y\":42,\"xStart\":-19,\"xEnd\":-9},{\"y\":42,\"xStart\":9,\"xEnd\":19},{\"y\":43,\"xStart\":-19,\"xEnd\":-8},{\"y\":43,\"xStart\":8,\"xEnd\":19},{\"y\":44,\"xStart\":-19,\"xEnd\":-8},{\"y\":44,\"xStart\":8,\"xEnd\":19},{\"y\":45,\"xStart\":-19,\"xEnd\":-7},{\"y\":45,\"xStart\":7,\"xEnd\":19},{\"y\":46,\"xStart\":-19,\"xEnd\":-7},{\"y\":46,\"xStart\":7,\"xEnd\":19},{\"y\":47,\"xStart\":-19,\"xEnd\":-6},{\"y\":47,\"xStart\":6,\"xEnd\":19},{\"y\":48,\"xStart\":-19,\"xEnd\":-6},{\"y\":48,\"xStart\":6,\"xEnd\":19},{\"y\":49,\"xStart\":-19,\"xEnd\":-7},{\"y\":49,\"xStart\":7,\"xEnd\":19},{\"y\":50,\"xStart\":-18,\"xEnd\":-7},{\"y\":50,\"xStart\":7,\"xEnd\":18},{\"y\":51,\"xStart\":-18,\"xEnd\":-8},{\"y\":51,\"xStart\":8,\"xEnd\":18},{\"y\":52,\"xStart\":-18,\"xEnd\":-8},{\"y\":52,\"xStart\":8,\"xEnd\":18},{\"y\":53,\"xStart\":-17,\"xEnd\":-9},{\"y\":53,\"xStart\":9,\"xEnd\":17},{\"y\":54,\"xStart\":-17,\"xEnd\":-9},{\"y\":54,\"xStart\":9,\"xEnd\":17},{\"y\":55,\"xStart\":-16,\"xEnd\":-10},{\"y\":55,\"xStart\":10,\"xEnd\":16},{\"y\":56,\"xStart\":-16,\"xEnd\":-10},{\"y\":56,\"xStart\":10,\"xEnd\":16}],\"frontRows\":[{\"y\":14,\"xStart\":-16,\"xEnd\":-9},{\"y\":14,\"xStart\":9,\"xEnd\":16},{\"y\":15,\"xStart\":-16,\"xEnd\":-10},{\"y\":15,\"xStart\":10,\"xEnd\":16},{\"y\":16,\"xStart\":-17,\"xEnd\":-10},{\"y\":16,\"xStart\":10,\"xEnd\":17},{\"y\":17,\"xStart\":-17,\"xEnd\":-11},{\"y\":17,\"xStart\":11,\"xEnd\":17},{\"y\":18,\"xStart\":-17,\"xEnd\":-11},{\"y\":18,\"xStart\":11,\"xEnd\":17},{\"y\":19,\"xStart\":-17,\"xEnd\":-11},{\"y\":19,\"xStart\":11,\"xEnd\":17},{\"y\":20,\"xStart\":-17,\"xEnd\":-11},{\"y\":20,\"xStart\":11,\"xEnd\":17},{\"y\":21,\"xStart\":-17,\"xEnd\":-12},{\"y\":21,\"xStart\":12,\"xEnd\":17},{\"y\":22,\"xStart\":-17,\"xEnd\":-12},{\"y\":22,\"xStart\":12,\"xEnd\":17},{\"y\":23,\"xStart\":-17,\"xEnd\":-12},{\"y\":23,\"xStart\":12,\"xEnd\":17},{\"y\":24,\"xStart\":-17,\"xEnd\":-12},{\"y\":24,\"xStart\":12,\"xEnd\":17},{\"y\":25,\"xStart\":-17,\"xEnd\":-12},{\"y\":25,\"xStart\":12,\"xEnd\":17},{\"y\":26,\"xStart\":-17,\"xEnd\":-13},{\"y\":26,\"xStart\":13,\"xEnd\":17},{\"y\":27,\"xStart\":-17,\"xEnd\":-13},{\"y\":27,\"xStart\":13,\"xEnd\":17},{\"y\":28,\"xStart\":-17,\"xEnd\":-13},{\"y\":28,\"xStart\":13,\"xEnd\":17},{\"y\":29,\"xStart\":-17,\"xEnd\":-13},{\"y\":29,\"xStart\":13,\"xEnd\":17},{\"y\":30,\"xStart\":-17,\"xEnd\":-13},{\"y\":30,\"xStart\":13,\"xEnd\":17},{\"y\":31,\"xStart\":-17,\"xEnd\":-13},{\"y\":31,\"xStart\":13,\"xEnd\":17},{\"y\":32,\"xStart\":-17,\"xEnd\":-13},{\"y\":32,\"xStart\":13,\"xEnd\":17},{\"y\":33,\"xStart\":-17,\"xEnd\":-13},{\"y\":33,\"xStart\":13,\"xEnd\":17},{\"y\":34,\"xStart\":-17,\"xEnd\":-14},{\"y\":34,\"xStart\":14,\"xEnd\":17},{\"y\":35,\"xStart\":-17,\"xEnd\":-14},{\"y\":35,\"xStart\":14,\"xEnd\":17},{\"y\":36,\"xStart\":-17,\"xEnd\":-14},{\"y\":36,\"xStart\":14,\"xEnd\":17},{\"y\":37,\"xStart\":-17,\"xEnd\":-14},{\"y\":37,\"xStart\":14,\"xEnd\":17},{\"y\":38,\"xStart\":-17,\"xEnd\":-14},{\"y\":38,\"xStart\":14,\"xEnd\":17},{\"y\":39,\"xStart\":-17,\"xEnd\":-14},{\"y\":39,\"xStart\":14,\"xEnd\":17},{\"y\":40,\"xStart\":-17,\"xEnd\":-14},{\"y\":40,\"xStart\":14,\"xEnd\":17}],\"topRows\":[{\"y\":5,\"xStart\":-5,\"xEnd\":5},{\"y\":6,\"xStart\":-8,\"xEnd\":8},{\"y\":7,\"xStart\":-10,\"xEnd\":10},{\"y\":8,\"xStart\":-11,\"xEnd\":11},{\"y\":9,\"xStart\":-12,\"xEnd\":12},{\"y\":10,\"xStart\":-13,\"xEnd\":13},{\"y\":11,\"xStart\":-14,\"xEnd\":14},{\"y\":12,\"xStart\":-15,\"xEnd\":15},{\"y\":13,\"xStart\":-15,\"xEnd\":15},{\"y\":14,\"xStart\":-15,\"xEnd\":15},{\"y\":15,\"xStart\":-14,\"xEnd\":14},{\"y\":16,\"xStart\":-13,\"xEnd\":13}],\"coversEars\":true},\"mohawk\":{\"type\":\"mohawk\",\"backRows\":[],\"frontRows\":[],\"topRows\":[{\"y\":2,\"xStart\":-2,\"xEnd\":2},{\"y\":3,\"xStart\":-3,\"xEnd\":3},{\"y\":4,\"xStart\":-3,\"xEnd\":3},{\"y\":5,\"xStart\":-4,\"xEnd\":4},{\"y\":6,\"xStart\":-4,\"xEnd\":4},{\"y\":7,\"xStart\":-4,\"xEnd\":4},{\"y\":8,\"xStart\":-4,\"xEnd\":4},{\"y\":9,\"xStart\":-4,\"xEnd\":4},{\"y\":10,\"xStart\":-3,\"xEnd\":3},{\"y\":11,\"xStart\":-3,\"xEnd\":3},{\"y\":12,\"xStart\":-3,\"xEnd\":3},{\"y\":13,\"xStart\":-3,\"xEnd\":3},{\"y\":14,\"xStart\":-3,\"xEnd\":3},{\"y\":15,\"xStart\":-3,\"xEnd\":3},{\"y\":16,\"xStart\":-2,\"xEnd\":2}],\"coversEars\":false},\"ponytail\":{\"type\":\"ponytail\",\"backRows\":[{\"y\":16,\"xStart\":12,\"xEnd\":18},{\"y\":17,\"xStart\":13,\"xEnd\":19},{\"y\":18,\"xStart\":13,\"xEnd\":19},{\"y\":19,\"xStart\":14,\"xEnd\":20},{\"y\":20,\"xStart\":14,\"xEnd\":20},{\"y\":21,\"xStart\":14,\"xEnd\":21},{\"y\":22,\"xStart\":15,\"xEnd\":21},{\"y\":23,\"xStart\":15,\"xEnd\":22},{\"y\":24,\"xStart\":15,\"xEnd\":22},{\"y\":25,\"xStart\":16,\"xEnd\":22},{\"y\":26,\"xStart\":16,\"xEnd\":23},{\"y\":27,\"xStart\":16,\"xEnd\":23},{\"y\":28,\"xStart\":16,\"xEnd\":23},{\"y\":29,\"xStart\":17,\"xEnd\":23},{\"y\":30,\"xStart\":17,\"xEnd\":24},{\"y\":31,\"xStart\":17,\"xEnd\":24},{\"y\":32,\"xStart\":17,\"xEnd\":24},{\"y\":33,\"xStart\":18,\"xEnd\":24},{\"y\":34,\"xStart\":18,\"xEnd\":24},{\"y\":35,\"xStart\":18,\"xEnd\":24},{\"y\":36,\"xStart\":18,\"xEnd\":24},{\"y\":37,\"xStart\":18,\"xEnd\":24},{\"y\":38,\"xStart\":18,\"xEnd\":23},{\"y\":39,\"xStart\":18,\"xEnd\":23},{\"y\":40,\"xStart\":18,\"xEnd\":23},{\"y\":41,\"xStart\":18,\"xEnd\":22},{\"y\":42,\"xStart\":17,\"xEnd\":22},{\"y\":43,\"xStart\":17,\"xEnd\":22},{\"y\":44,\"xStart\":17,\"xEnd\":22},{\"y\":45,\"xStart\":17,\"xEnd\":21},{\"y\":46,\"xStart\":16,\"xEnd\":21},{\"y\":47,\"xStart\":16,\"xEnd\":20},{\"y\":48,\"xStart\":16,\"xEnd\":20}],\"frontRows\":[{\"y\":14,\"xStart\":-14,\"xEnd\":-10},{\"y\":14,\"xStart\":10,\"xEnd\":14},{\"y\":15,\"xStart\":-14,\"xEnd\":-11},{\"y\":15,\"xStart\":11,\"xEnd\":14},{\"y\":16,\"xStart\":-14,\"xEnd\":-11},{\"y\":16,\"xStart\":11,\"xEnd\":14}],\"topRows\":[{\"y\":7,\"xStart\":-8,\"xEnd\":8},{\"y\":8,\"xStart\":-10,\"xEnd\":10},{\"y\":9,\"xStart\":-11,\"xEnd\":11},{\"y\":10,\"xStart\":-12,\"xEnd\":12},{\"y\":11,\"xStart\":-12,\"xEnd\":12},{\"y\":12,\"xStart\":-13,\"xEnd\":13},{\"y\":13,\"xStart\":-13,\"xEnd\":13},{\"y\":14,\"xStart\":-13,\"xEnd\":13},{\"y\":15,\"xStart\":-12,\"xEnd\":12},{\"y\":16,\"xStart\":-12,\"xEnd\":12}],\"coversEars\":false},\"slicked\":{\"type\":\"slicked\",\"backRows\":[],\"frontRows\":[],\"topRows\":[{\"y\":9,\"xStart\":-9,\"xEnd\":9},{\"y\":10,\"xStart\":-11,\"xEnd\":11},{\"y\":11,\"xStart\":-12,\"xEnd\":12},{\"y\":12,\"xStart\":-12,\"xEnd\":12},{\"y\":13,\"xStart\":-13,\"xEnd\":13},{\"y\":14,\"xStart\":-13,\"xEnd\":13},{\"y\":15,\"xStart\":-13,\"xEnd\":13},{\"y\":16,\"xStart\":-12,\"xEnd\":12}],\"coversEars\":false},\"spiky\":{\"type\":\"spiky\",\"backRows\":[],\"frontRows\":[{\"y\":12,\"xStart\":-14,\"xEnd\":-12},{\"y\":12,\"xStart\":12,\"xEnd\":14},{\"y\":13,\"xStart\":-14,\"xEnd\":-12},{\"y\":13,\"xStart\":12,\"xEnd\":14}],\"topRows\":[{\"y\":3,\"xStart\":-6,\"xEnd\":-4},{\"y\":4,\"xStart\":-7,\"xEnd\":-3},{\"y\":5,\"xStart\":-8,\"xEnd\":-2},{\"y\":4,\"xStart\":-1,\"xEnd\":1},{\"y\":5,\"xStart\":-2,\"xEnd\":2},{\"y\":3,\"xStart\":4,\"xEnd\":6},{\"y\":4,\"xStart\":3,\"xEnd\":7},{\"y\":5,\"xStart\":2,\"xEnd\":8},{\"y\":6,\"xStart\":-9,\"xEnd\":9},{\"y\":7,\"xStart\":-10,\"xEnd\":10},{\"y\":8,\"xStart\":-11,\"xEnd\":11},{\"y\":9,\"xStart\":-12,\"xEnd\":12},{\"y\":10,\"xStart\":-12,\"xEnd\":12},{\"y\":11,\"xStart\":-13,\"xEnd\":13},{\"y\":12,\"xStart\":-13,\"xEnd\":13},{\"y\":13,\"xStart\":-13,\"xEnd\":13},{\"y\":14,\"xStart\":-12,\"xEnd\":12},{\"y\":15,\"xStart\":-12,\"xEnd\":12}],\"coversEars\":false},\"curly\":{\"type\":\"curly\",\"backRows\":[{\"y\":42,\"xStart\":-16,\"xEnd\":-10},{\"y\":42,\"xStart\":10,\"xEnd\":16},{\"y\":43,\"xStart\":-17,\"xEnd\":-10},{\"y\":43,\"xStart\":10,\"xEnd\":17},{\"y\":44,\"xStart\":-17,\"xEnd\":-9},{\"y\":44,\"xStart\":9,\"xEnd\":17},{\"y\":45,\"xStart\":-17,\"xEnd\":-9},{\"y\":45,\"xStart\":9,\"xEnd\":17},{\"y\":46,\"xStart\":-17,\"xEnd\":-9},{\"y\":46,\"xStart\":9,\"xEnd\":17}],\"frontRows\":[{\"y\":12,\"xStart\":-17,\"xEnd\":-9},{\"y\":12,\"xStart\":9,\"xEnd\":17},{\"y\":13,\"xStart\":-17,\"xEnd\":-10},{\"y\":13,\"xStart\":10,\"xEnd\":17},{\"y\":14,\"xStart\":-18,\"xEnd\":-10},{\"y\":14,\"xStart\":10,\"xEnd\":18},{\"y\":15,\"xStart\":-18,\"xEnd\":-11},{\"y\":15,\"xStart\":11,\"xEnd\":18},{\"y\":16,\"xStart\":-18,\"xEnd\":-11},{\"y\":16,\"xStart\":11,\"xEnd\":18},{\"y\":17,\"xStart\":-18,\"xEnd\":-11},{\"y\":17,\"xStart\":11,\"xEnd\":18},{\"y\":18,\"xStart\":-18,\"xEnd\":-12},{\"y\":18,\"xStart\":12,\"xEnd\":18},{\"y\":19,\"xStart\":-18,\"xEnd\":-12},{\"y\":19,\"xStart\":12,\"xEnd\":18},{\"y\":20,\"xStart\":-18,\"xEnd\":-12},{\"y\":20,\"xStart\":12,\"xEnd\":18},{\"y\":21,\"xStart\":-18,\"xEnd\":-12},{\"y\":21,\"xStart\":12,\"xEnd\":18},{\"y\":22,\"xStart\":-17,\"xEnd\":-12},{\"y\":22,\"xStart\":12,\"xEnd\":17},{\"y\":23,\"xStart\":-17,\"xEnd\":-13},{\"y\":23,\"xStart\":13,\"xEnd\":17},{\"y\":24,\"xStart\":-17,\"xEnd\":-13},{\"y\":24,\"xStart\":13,\"xEnd\":17},{\"y\":25,\"xStart\":-17,\"xEnd\":-13},{\"y\":25,\"xStart\":13,\"xEnd\":17},{\"y\":26,\"xStart\":-17,\"xEnd\":-13},{\"y\":26,\"xStart\":13,\"xEnd\":17},{\"y\":27,\"xStart\":-17,\"xEnd\":-13},{\"y\":27,\"xStart\":13,\"xEnd\":17},{\"y\":28,\"xStart\":-16,\"xEnd\":-13},{\"y\":28,\"xStart\":13,\"xEnd\":16},{\"y\":29,\"xStart\":-16,\"xEnd\":-13},{\"y\":29,\"xStart\":13,\"xEnd\":16},{\"y\":30,\"xStart\":-16,\"xEnd\":-13},{\"y\":30,\"xStart\":13,\"xEnd\":16},{\"y\":31,\"xStart\":-16,\"xEnd\":-13},{\"y\":31,\"xStart\":13,\"xEnd\":16},{\"y\":32,\"xStart\":-16,\"xEnd\":-13},{\"y\":32,\"xStart\":13,\"xEnd\":16}],\"topRows\":[{\"y\":4,\"xStart\":-6,\"xEnd\":6},{\"y\":5,\"xStart\":-9,\"xEnd\":9},{\"y\":6,\"xStart\":-11,\"xEnd\":11},{\"y\":7,\"xStart\":-13,\"xEnd\":13},{\"y\":8,\"xStart\":-14,\"xEnd\":14},{\"y\":9,\"xStart\":-15,\"xEnd\":15},{\"y\":10,\"xStart\":-15,\"xEnd\":15},{\"y\":11,\"xStart\":-16,\"xEnd\":16},{\"y\":12,\"xStart\":-16,\"xEnd\":16},{\"y\":13,\"xStart\":-15,\"xEnd\":15},{\"y\":14,\"xStart\":-14,\"xEnd\":14},{\"y\":15,\"xStart\":-13,\"xEnd\":13},{\"y\":16,\"xStart\":-12,\"xEnd\":12}],\"coversEars\":true},\"buzz\":{\"type\":\"buzz\",\"backRows\":[],\"frontRows\":[{\"y\":13,\"xStart\":-13,\"xEnd\":-11},{\"y\":13,\"xStart\":11,\"xEnd\":13},{\"y\":14,\"xStart\":-13,\"xEnd\":-11},{\"y\":14,\"xStart\":11,\"xEnd\":13}],\"topRows\":[{\"y\":9,\"xStart\":-7,\"xEnd\":7},{\"y\":10,\"xStart\":-9,\"xEnd\":9},{\"y\":11,\"xStart\":-10,\"xEnd\":10},{\"y\":12,\"xStart\":-11,\"xEnd\":11},{\"y\":13,\"xStart\":-11,\"xEnd\":11},{\"y\":14,\"xStart\":-11,\"xEnd\":11},{\"y\":15,\"xStart\":-11,\"xEnd\":11}],\"coversEars\":false},\"afro\":{\"type\":\"afro\",\"backRows\":[],\"frontRows\":[{\"y\":8,\"xStart\":-18,\"xEnd\":-12},{\"y\":8,\"xStart\":12,\"xEnd\":18},{\"y\":9,\"xStart\":-20,\"xEnd\":-11},{\"y\":9,\"xStart\":11,\"xEnd\":20},{\"y\":10,\"xStart\":-21,\"xEnd\":-11},{\"y\":10,\"xStart\":11,\"xEnd\":21},{\"y\":11,\"xStart\":-22,\"xEnd\":-11},{\"y\":11,\"xStart\":11,\"xEnd\":22},{\"y\":12,\"xStart\":-22,\"xEnd\":-11},{\"y\":12,\"xStart\":11,\"xEnd\":22},{\"y\":13,\"xStart\":-22,\"xEnd\":-11},{\"y\":13,\"xStart\":11,\"xEnd\":22},{\"y\":14,\"xStart\":-22,\"xEnd\":-11},{\"y\":14,\"xStart\":11,\"xEnd\":22},{\"y\":15,\"xStart\":-21,\"xEnd\":-12},{\"y\":15,\"xStart\":12,\"xEnd\":21},{\"y\":16,\"xStart\":-20,\"xEnd\":-12},{\"y\":16,\"xStart\":12,\"xEnd\":20},{\"y\":17,\"xStart\":-19,\"xEnd\":-13},{\"y\":17,\"xStart\":13,\"xEnd\":19},{\"y\":18,\"xStart\":-18,\"xEnd\":-13},{\"y\":18,\"xStart\":13,\"xEnd\":18}],\"topRows\":[{\"y\":0,\"xStart\":-6,\"xEnd\":6},{\"y\":1,\"xStart\":-10,\"xEnd\":10},{\"y\":2,\"xStart\":-13,\"xEnd\":13},{\"y\":3,\"xStart\":-15,\"xEnd\":15},{\"y\":4,\"xStart\":-17,\"xEnd\":17},{\"y\":5,\"xStart\":-18,\"xEnd\":18},{\"y\":6,\"xStart\":-19,\"xEnd\":19},{\"y\":7,\"xStart\":-19,\"xEnd\":19},{\"y\":8,\"xStart\":-19,\"xEnd\":19},{\"y\":9,\"xStart\":-19,\"xEnd\":19},{\"y\":10,\"xStart\":-18,\"xEnd\":18},{\"y\":11,\"xStart\":-17,\"xEnd\":17},{\"y\":12,\"xStart\":-16,\"xEnd\":16},{\"y\":13,\"xStart\":-15,\"xEnd\":15},{\"y\":14,\"xStart\":-14,\"xEnd\":14},{\"y\":15,\"xStart\":-13,\"xEnd\":13}],\"coversEars\":true},\"undercut\":{\"type\":\"undercut\",\"backRows\":[],\"frontRows\":[{\"y\":14,\"xStart\":-14,\"xEnd\":-12},{\"y\":14,\"xStart\":12,\"xEnd\":14},{\"y\":15,\"xStart\":-14,\"xEnd\":-12},{\"y\":15,\"xStart\":12,\"xEnd\":14}],\"topRows\":[{\"y\":6,\"xStart\":-4,\"xEnd\":10},{\"y\":7,\"xStart\":-6,\"xEnd\":12},{\"y\":8,\"xStart\":-8,\"xEnd\":14},{\"y\":9,\"xStart\":-9,\"xEnd\":15},{\"y\":10,\"xStart\":-10,\"xEnd\":15},{\"y\":11,\"xStart\":-11,\"xEnd\":14},{\"y\":12,\"xStart\":-12,\"xEnd\":13},{\"y\":13,\"xStart\":-12,\"xEnd\":12},{\"y\":14,\"xStart\":-12,\"xEnd\":12},{\"y\":15,\"xStart\":-12,\"xEnd\":12},{\"y\":16,\"xStart\":-11,\"xEnd\":11}],\"coversEars\":false},\"wavy\":{\"type\":\"wavy\",\"backRows\":[{\"y\":40,\"xStart\":-16,\"xEnd\":-11},{\"y\":40,\"xStart\":11,\"xEnd\":16},{\"y\":41,\"xStart\":-17,\"xEnd\":-10},{\"y\":41,\"xStart\":10,\"xEnd\":17},{\"y\":42,\"xStart\":-17,\"xEnd\":-10},{\"y\":42,\"xStart\":10,\"xEnd\":17}],\"frontRows\":[{\"y\":13,\"xStart\":-16,\"xEnd\":-10},{\"y\":13,\"xStart\":10,\"xEnd\":16},{\"y\":14,\"xStart\":-17,\"xEnd\":-10},{\"y\":14,\"xStart\":10,\"xEnd\":17},{\"y\":15,\"xStart\":-17,\"xEnd\":-11},{\"y\":15,\"xStart\":11,\"xEnd\":17},{\"y\":16,\"xStart\":-17,\"xEnd\":-11},{\"y\":16,\"xStart\":11,\"xEnd\":17},{\"y\":17,\"xStart\":-17,\"xEnd\":-12},{\"y\":17,\"xStart\":12,\"xEnd\":17},{\"y\":18,\"xStart\":-16,\"xEnd\":-12},{\"y\":18,\"xStart\":12,\"xEnd\":16},{\"y\":19,\"xStart\":-16,\"xEnd\":-12},{\"y\":19,\"xStart\":12,\"xEnd\":16},{\"y\":20,\"xStart\":-16,\"xEnd\":-12},{\"y\":20,\"xStart\":12,\"xEnd\":16},{\"y\":21,\"xStart\":-16,\"xEnd\":-13},{\"y\":21,\"xStart\":13,\"xEnd\":16},{\"y\":22,\"xStart\":-16,\"xEnd\":-13},{\"y\":22,\"xStart\":13,\"xEnd\":16},{\"y\":23,\"xStart\":-15,\"xEnd\":-13},{\"y\":23,\"xStart\":13,\"xEnd\":15},{\"y\":24,\"xStart\":-15,\"xEnd\":-13},{\"y\":24,\"xStart\":13,\"xEnd\":15},{\"y\":25,\"xStart\":-14,\"xEnd\":-13},{\"y\":25,\"xStart\":13,\"xEnd\":14}],\"topRows\":[{\"y\":6,\"xStart\":-8,\"xEnd\":8},{\"y\":7,\"xStart\":-11,\"xEnd\":11},{\"y\":8,\"xStart\":-13,\"xEnd\":13},{\"y\":9,\"xStart\":-14,\"xEnd\":14},{\"y\":10,\"xStart\":-15,\"xEnd\":15},{\"y\":11,\"xStart\":-15,\"xEnd\":15},{\"y\":12,\"xStart\":-14,\"xEnd\":14},{\"y\":13,\"xStart\":-13,\"xEnd\":13},{\"y\":14,\"xStart\":-12,\"xEnd\":12},{\"y\":15,\"xStart\":-12,\"xEnd\":12},{\"y\":16,\"xStart\":-11,\"xEnd\":11}],\"coversEars\":true},\"bob\":{\"type\":\"bob\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":true},\"bun\":{\"type\":\"bun\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"mullet\":{\"type\":\"mullet\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"pigtails\":{\"type\":\"pigtails\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"pompadour\":{\"type\":\"pompadour\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"coils\":{\"type\":\"coils\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"locs\":{\"type\":\"locs\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":true},\"braids\":{\"type\":\"braids\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":true},\"cornrows\":{\"type\":\"cornrows\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"pixie\":{\"type\":\"pixie\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"long_bangs\":{\"type\":\"long_bangs\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":true},\"long_wavy\":{\"type\":\"long_wavy\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":true},\"curly_long\":{\"type\":\"curly_long\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":true},\"space_buns\":{\"type\":\"space_buns\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false},\"side_braid\":{\"type\":\"side_braid\",\"backRows\":[],\"frontRows\":[],\"topRows\":[],\"coversEars\":false}}")
	};
	var facial_hair_default = {
		version: "1.0",
		description: "Facial hair style pixel definitions for portrait generation",
		styles: {
			"none": {
				"type": "none",
				"rows": []
			},
			"stubble": {
				"type": "stubble",
				"rows": [
					{
						"y": 38,
						"xStart": -6,
						"xEnd": 6
					},
					{
						"y": 40,
						"xStart": -8,
						"xEnd": 8
					},
					{
						"y": 42,
						"xStart": -7,
						"xEnd": 7
					},
					{
						"y": 44,
						"xStart": -5,
						"xEnd": 5
					}
				]
			},
			"goatee": {
				"type": "goatee",
				"rows": [
					{
						"y": 38,
						"xStart": -4,
						"xEnd": 4
					},
					{
						"y": 40,
						"xStart": -5,
						"xEnd": 5
					},
					{
						"y": 42,
						"xStart": -5,
						"xEnd": 5
					},
					{
						"y": 44,
						"xStart": -4,
						"xEnd": 4
					},
					{
						"y": 46,
						"xStart": -3,
						"xEnd": 3
					},
					{
						"y": 48,
						"xStart": -2,
						"xEnd": 2
					}
				]
			},
			"full_beard": {
				"type": "full_beard",
				"rows": [
					{
						"y": 34,
						"xStart": -10,
						"xEnd": -6
					},
					{
						"y": 34,
						"xStart": 6,
						"xEnd": 10
					},
					{
						"y": 35,
						"xStart": -11,
						"xEnd": -4
					},
					{
						"y": 35,
						"xStart": 4,
						"xEnd": 11
					},
					{
						"y": 36,
						"xStart": -12,
						"xEnd": 12
					},
					{
						"y": 37,
						"xStart": -12,
						"xEnd": 12
					},
					{
						"y": 38,
						"xStart": -12,
						"xEnd": 12
					},
					{
						"y": 39,
						"xStart": -12,
						"xEnd": 12
					},
					{
						"y": 40,
						"xStart": -12,
						"xEnd": 12
					},
					{
						"y": 41,
						"xStart": -11,
						"xEnd": 11
					},
					{
						"y": 42,
						"xStart": -11,
						"xEnd": 11
					},
					{
						"y": 43,
						"xStart": -10,
						"xEnd": 10
					},
					{
						"y": 44,
						"xStart": -10,
						"xEnd": 10
					},
					{
						"y": 45,
						"xStart": -9,
						"xEnd": 9
					},
					{
						"y": 46,
						"xStart": -8,
						"xEnd": 8
					},
					{
						"y": 47,
						"xStart": -7,
						"xEnd": 7
					},
					{
						"y": 48,
						"xStart": -6,
						"xEnd": 6
					},
					{
						"y": 49,
						"xStart": -5,
						"xEnd": 5
					},
					{
						"y": 50,
						"xStart": -4,
						"xEnd": 4
					},
					{
						"y": 51,
						"xStart": -3,
						"xEnd": 3
					},
					{
						"y": 52,
						"xStart": -2,
						"xEnd": 2
					}
				]
			},
			"mustache": {
				"type": "mustache",
				"rows": [
					{
						"y": 34,
						"xStart": -6,
						"xEnd": -2
					},
					{
						"y": 34,
						"xStart": 2,
						"xEnd": 6
					},
					{
						"y": 35,
						"xStart": -7,
						"xEnd": -1
					},
					{
						"y": 35,
						"xStart": 1,
						"xEnd": 7
					},
					{
						"y": 36,
						"xStart": -7,
						"xEnd": -2
					},
					{
						"y": 36,
						"xStart": 2,
						"xEnd": 7
					}
				]
			},
			"mutton_chops": {
				"type": "mutton_chops",
				"rows": [
					{
						"y": 28,
						"xStart": -13,
						"xEnd": -10
					},
					{
						"y": 28,
						"xStart": 10,
						"xEnd": 13
					},
					{
						"y": 29,
						"xStart": -13,
						"xEnd": -10
					},
					{
						"y": 29,
						"xStart": 10,
						"xEnd": 13
					},
					{
						"y": 30,
						"xStart": -14,
						"xEnd": -9
					},
					{
						"y": 30,
						"xStart": 9,
						"xEnd": 14
					},
					{
						"y": 31,
						"xStart": -14,
						"xEnd": -9
					},
					{
						"y": 31,
						"xStart": 9,
						"xEnd": 14
					},
					{
						"y": 32,
						"xStart": -14,
						"xEnd": -9
					},
					{
						"y": 32,
						"xStart": 9,
						"xEnd": 14
					},
					{
						"y": 33,
						"xStart": -14,
						"xEnd": -8
					},
					{
						"y": 33,
						"xStart": 8,
						"xEnd": 14
					},
					{
						"y": 34,
						"xStart": -14,
						"xEnd": -8
					},
					{
						"y": 34,
						"xStart": 8,
						"xEnd": 14
					},
					{
						"y": 35,
						"xStart": -14,
						"xEnd": -8
					},
					{
						"y": 35,
						"xStart": 8,
						"xEnd": 14
					},
					{
						"y": 36,
						"xStart": -14,
						"xEnd": -8
					},
					{
						"y": 36,
						"xStart": 8,
						"xEnd": 14
					},
					{
						"y": 37,
						"xStart": -13,
						"xEnd": -8
					},
					{
						"y": 37,
						"xStart": 8,
						"xEnd": 13
					},
					{
						"y": 38,
						"xStart": -13,
						"xEnd": -8
					},
					{
						"y": 38,
						"xStart": 8,
						"xEnd": 13
					},
					{
						"y": 39,
						"xStart": -13,
						"xEnd": -8
					},
					{
						"y": 39,
						"xStart": 8,
						"xEnd": 13
					},
					{
						"y": 40,
						"xStart": -13,
						"xEnd": -8
					},
					{
						"y": 40,
						"xStart": 8,
						"xEnd": 13
					},
					{
						"y": 41,
						"xStart": -12,
						"xEnd": -9
					},
					{
						"y": 41,
						"xStart": 9,
						"xEnd": 12
					},
					{
						"y": 42,
						"xStart": -12,
						"xEnd": -9
					},
					{
						"y": 42,
						"xStart": 9,
						"xEnd": 12
					},
					{
						"y": 43,
						"xStart": -12,
						"xEnd": -9
					},
					{
						"y": 43,
						"xStart": 9,
						"xEnd": 12
					},
					{
						"y": 44,
						"xStart": -12,
						"xEnd": -9
					},
					{
						"y": 44,
						"xStart": 9,
						"xEnd": 12
					}
				]
			},
			"soul_patch": {
				"type": "soul_patch",
				"rows": []
			},
			"van_dyke": {
				"type": "van_dyke",
				"rows": []
			},
			"handlebar": {
				"type": "handlebar",
				"rows": []
			},
			"chinstrap": {
				"type": "chinstrap",
				"rows": []
			}
		}
	};
	// src/portrait/jobs.ts
	/**
	* NPC Job Types
	* Defines the role/occupation of an NPC (portrait / persona flavor).
	* Legacy space-NPC behavior tables (JOB_CONFIGS + guards) were removed in
	* unused after the React rewrite.
	*/
	var NPC_JOBS = {
		PIRATE: "pirate",
		BOUNTY_HUNTER: "bounty_hunter",
		PATROL_GUARD: "patrol_guard",
		ESCORT: "escort",
		TRADER: "trader",
		MINER: "miner",
		SALVAGER: "salvager",
		SMUGGLER: "smuggler"
	};
	// src/portrait/PortraitTemplates.ts
	/**
	* PortraitTemplates - Face shape and job-specific configuration templates
	*
	* Defines the structural templates for face generation and
	* job-specific accessory/clothing pools.
	*
	* Loads template data from portrait-face-templates.json, portrait-job-configs.json,
	* portrait-name-pools.json, and portrait-procedural-config.json
	*/
	var PortraitTemplatesData = class {
		static {
			this.faceTemplatesData = null;
		}
		static {
			this.jobConfigsData = null;
		}
		static {
			this.namePoolsData = null;
		}
		static {
			this.proceduralConfigData = null;
		}
		/**
		* Check if all data is loaded
		*/
		static isLoaded() {
			return this.faceTemplatesData !== null && this.jobConfigsData !== null && this.namePoolsData !== null && this.proceduralConfigData !== null;
		}
		/**
		* Inject data directly (replaces the bundled data)
		*/
		static injectData(faceTemplates, jobConfigs, namePools, proceduralConfig) {
			this.faceTemplatesData = faceTemplates;
			this.jobConfigsData = jobConfigs;
			this.namePoolsData = namePools;
			this.proceduralConfigData = proceduralConfig;
		}
		static get FACE_TEMPLATES() {
			if (!this.faceTemplatesData) throw new Error("PortraitTemplates: Face templates data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.faceTemplatesData.templates;
		}
		static get FACE_TEMPLATE_KEYS() {
			return Object.keys(this.FACE_TEMPLATES);
		}
		static get FEATURE_PLACEMENTS() {
			if (!this.faceTemplatesData) throw new Error("PortraitTemplates: Face templates data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.faceTemplatesData.featurePlacements;
		}
		static get DEFAULT_FEATURE_PLACEMENT() {
			if (!this.faceTemplatesData) throw new Error("PortraitTemplates: Face templates data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.faceTemplatesData.defaultFeaturePlacement;
		}
		static get JOB_PORTRAIT_CONFIGS() {
			if (!this.jobConfigsData) throw new Error("PortraitTemplates: Job configs data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.jobConfigsData.jobs;
		}
		static get FIRST_NAMES_MALE() {
			if (!this.namePoolsData) throw new Error("PortraitTemplates: Name pools data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.namePoolsData.firstNamesMale;
		}
		static get FIRST_NAMES_FEMALE() {
			if (!this.namePoolsData) throw new Error("PortraitTemplates: Name pools data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.namePoolsData.firstNamesFemale;
		}
		static get LAST_NAMES() {
			if (!this.namePoolsData) throw new Error("PortraitTemplates: Name pools data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.namePoolsData.lastNames;
		}
		static get GENDER_HAIR_POOLS() {
			if (!this.proceduralConfigData) throw new Error("PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.proceduralConfigData.genderHairPools;
		}
		static get GENDER_FACIAL_HAIR_POOLS() {
			if (!this.proceduralConfigData) throw new Error("PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.proceduralConfigData.genderFacialHairPools;
		}
		static get SKIN_TONE_WEIGHTS() {
			if (!this.proceduralConfigData) throw new Error("PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.proceduralConfigData.skinToneWeights;
		}
		static get HAIR_COLOR_WEIGHTS() {
			if (!this.proceduralConfigData) throw new Error("PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.proceduralConfigData.hairColorWeights;
		}
		static get EYE_COLOR_WEIGHTS() {
			if (!this.proceduralConfigData) throw new Error("PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.proceduralConfigData.eyeColorWeights;
		}
	};
	/**
	* Get job portrait config with fallback
	*/
	function getJobPortraitConfig(job) {
		const configs = PortraitTemplatesData.JOB_PORTRAIT_CONFIGS;
		return configs[job] || configs[NPC_JOBS.TRADER];
	}
	/**
	* Get face template by jaw curve
	*/
	function getFaceTemplate(jawCurve) {
		return PortraitTemplatesData.FACE_TEMPLATES[jawCurve];
	}
	/**
	* Get feature placement for face shape
	*/
	function getFeaturePlacement(jawCurve) {
		return PortraitTemplatesData.FEATURE_PLACEMENTS[jawCurve];
	}
	// src/portrait/seaPalettes.ts
	var SEA_PALETTES = {
		sea_navy: {
			primary: "#1e2c4c",
			secondary: "#e4e0d4",
			accent: "#d8b048",
			outline: "#0a1020"
		},
		sea_admiralty: {
			primary: "#141a2c",
			secondary: "#f0ece0",
			accent: "#e0bc50",
			outline: "#06080e"
		},
		sea_crimson: {
			primary: "#7a1e24",
			secondary: "#e8dcc0",
			accent: "#2a4c8a",
			outline: "#2c0a0c"
		},
		sea_ivory: {
			primary: "#d8d2c0",
			secondary: "#1e2c4c",
			accent: "#c8a040",
			outline: "#585040"
		},
		sea_teal: {
			primary: "#1e5a5a",
			secondary: "#d8d0b8",
			accent: "#d8a040",
			outline: "#0a2424"
		},
		sea_tar: {
			primary: "#22201e",
			secondary: "#c8b890",
			accent: "#a83a30",
			outline: "#0a0908"
		},
		sea_sailcloth: {
			primary: "#b8a888",
			secondary: "#8a7a5c",
			accent: "#2c4a70",
			outline: "#4a3e2a"
		},
		sea_stripe: {
			primary: "#22386a",
			secondary: "#e8e6dc",
			accent: "#c83a30",
			outline: "#0c1428"
		},
		sea_plum: {
			primary: "#4a2440",
			secondary: "#e0d0b8",
			accent: "#d8b048",
			outline: "#1c0c18"
		}
	};
	/** Labels for an editor. */
	var SEA_COLORWAYS = [
		{
			value: "sea_navy",
			label: "Navy and Gold"
		},
		{
			value: "sea_admiralty",
			label: "Admiralty Black"
		},
		{
			value: "sea_crimson",
			label: "Governor Red"
		},
		{
			value: "sea_ivory",
			label: "Dress Ivory"
		},
		{
			value: "sea_teal",
			label: "Lagoon Teal"
		},
		{
			value: "sea_tar",
			label: "Tar and Rope"
		},
		{
			value: "sea_sailcloth",
			label: "Sailcloth"
		},
		{
			value: "sea_stripe",
			label: "Deck Stripe"
		},
		{
			value: "sea_plum",
			label: "Corsair Plum"
		}
	];
	// src/portrait/PortraitPalettes.ts
	/**
	* PortraitPalettes - Color palettes for procedural character portrait generation
	*
	* Each palette type has discrete colors with multiple shading levels
	* for proper pixel-art lighting. Following the same pattern as PlanetPalettes.
	*
	* Loads palette data from portrait-color-palettes.json
	*/
	var PortraitPalettesData = class {
		static {
			this.palettesData = null;
		}
		static {
			this.baseData = null;
		}
		static {
			this.extras = {};
		}
		/**
		* Check if data is loaded
		*/
		static isLoaded() {
			return this.palettesData !== null;
		}
		/**
		* Inject data directly (replaces the bundled data)
		*/
		static injectData(colorPalettes) {
			this.baseData = colorPalettes;
			this.rebuild();
		}
		/**
		* Layer extra palettes over the injected data, by key (an AvatarConfig's
		* `palettes`; setAvatarConfig calls this). Pass {} to drop them again.
		*/
		static setExtras(extras) {
			this.extras = extras ?? {};
			this.rebuild();
		}
		static rebuild() {
			const base = this.baseData;
			const e = this.extras;
			if (!base || !(e.skin || e.hair || e.eye || e.clothing)) {
				this.palettesData = base;
				return;
			}
			this.palettesData = {
				...base,
				skinPalettes: {
					...base.skinPalettes,
					...e.skin
				},
				hairPalettes: {
					...base.hairPalettes,
					...e.hair
				},
				eyePalettes: {
					...base.eyePalettes,
					...e.eye
				},
				clothingPalettes: {
					...base.clothingPalettes,
					...e.clothing
				}
			};
		}
		static get SKIN_PALETTES() {
			if (!this.palettesData) throw new Error("PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.palettesData.skinPalettes;
		}
		static get SKIN_PALETTE_KEYS() {
			return Object.keys(this.SKIN_PALETTES);
		}
		static get HAIR_PALETTES() {
			if (!this.palettesData) throw new Error("PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.palettesData.hairPalettes;
		}
		static get HAIR_PALETTE_KEYS() {
			return Object.keys(this.HAIR_PALETTES);
		}
		static get EYE_PALETTES() {
			if (!this.palettesData) throw new Error("PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.palettesData.eyePalettes;
		}
		static get EYE_PALETTE_KEYS() {
			return Object.keys(this.EYE_PALETTES);
		}
		static get CLOTHING_PALETTES() {
			if (!this.palettesData) throw new Error("PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.palettesData.clothingPalettes;
		}
		static get CLOTHING_PALETTE_KEYS() {
			return Object.keys(this.CLOTHING_PALETTES);
		}
		static get ACCESSORY_PALETTES() {
			if (!this.palettesData) throw new Error("PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.palettesData.accessoryPalettes;
		}
		static get BACKGROUND_PALETTES() {
			if (!this.palettesData) throw new Error("PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.palettesData.backgroundPalettes;
		}
		static get PROFESSION_COLORS() {
			return {
				combat: {
					primary: "#ff4444",
					secondary: "#cc3333",
					glow: "rgba(255, 68, 68, 0.3)"
				},
				economic: {
					primary: "#00ff00",
					secondary: "#00cc00",
					glow: "rgba(0, 255, 0, 0.3)"
				}
			};
		}
	};
	/**
	* Get a skin palette by key, with fallback
	*/
	function getSkinPalette(key) {
		const palettes = PortraitPalettesData.SKIN_PALETTES;
		return palettes[key] || palettes.medium;
	}
	/**
	* Get a hair palette by key, with fallback
	*/
	function getHairPalette(key) {
		const palettes = PortraitPalettesData.HAIR_PALETTES;
		return palettes[key] || palettes.brown;
	}
	/**
	* Get an eye palette by key, with fallback
	*/
	function getEyePalette(key) {
		const palettes = PortraitPalettesData.EYE_PALETTES;
		return palettes[key] || palettes.brown;
	}
	/**
	* Get a clothing palette by key, with fallback
	*/
	function getClothingPalette(key) {
		const palettes = PortraitPalettesData.CLOTHING_PALETTES;
		if (palettes[key]) return palettes[key];
		if (Object.prototype.hasOwnProperty.call(SEA_PALETTES, key)) return SEA_PALETTES[key];
		return palettes.neutral;
	}
	/**
	* Get accessory palette by key, with fallback
	*/
	function getAccessoryPalette(key) {
		const palettes = PortraitPalettesData.ACCESSORY_PALETTES;
		return palettes[key] || palettes.leather_brown;
	}
	/**
	* Parse hex color to RGB
	*/
	function hexToRgb(hex) {
		const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
		if (!result) return {
			r: 0,
			g: 0,
			b: 0
		};
		return {
			r: parseInt(result[1], 16),
			g: parseInt(result[2], 16),
			b: parseInt(result[3], 16)
		};
	}
	/**
	* Convert RGB to hex
	*/
	function rgbToHex(r, g, b) {
		const toHex = (c) => {
			const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
			return hex.length === 1 ? "0" + hex : hex;
		};
		return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
	}
	/**
	* Blend two colors
	*/
	function blendColors(color1, color2, factor) {
		const c1 = hexToRgb(color1);
		const c2 = hexToRgb(color2);
		const f = Math.max(0, Math.min(1, factor));
		return rgbToHex(c1.r + (c2.r - c1.r) * f, c1.g + (c2.g - c1.g) * f, c1.b + (c2.b - c1.b) * f);
	}
	/**
	* Darken a color
	*/
	function darkenColor(color, amount) {
		const c = hexToRgb(color);
		const f = 1 - Math.max(0, Math.min(1, amount));
		return rgbToHex(c.r * f, c.g * f, c.b * f);
	}
	/**
	* Lighten a color
	*/
	function lightenColor(color, amount) {
		const c = hexToRgb(color);
		const f = Math.max(0, Math.min(1, amount));
		return rgbToHex(c.r + (255 - c.r) * f, c.g + (255 - c.g) * f, c.b + (255 - c.b) * f);
	}
	// src/portrait/PortraitStyles.ts
	var PORTRAIT_SIZE = 64;
	var FACE_HEIGHT_FRAC = .6;
	function portraitFaceBox(heightRatio) {
		const faceTop = 16;
		const faceHeight = Math.floor(64 * heightRatio * FACE_HEIGHT_FRAC);
		return {
			faceTop,
			faceHeight,
			headBottom: faceTop + faceHeight
		};
	}
	var PortraitStylesData = class {
		static {
			this.hairStylesData = null;
		}
		static {
			this.facialHairData = null;
		}
		/**
		* Check if all data is loaded
		*/
		static isLoaded() {
			return this.hairStylesData !== null && this.facialHairData !== null;
		}
		/**
		* Inject data directly (replaces the bundled data): hair and
		* facial hair; clothing/headwear are code painters.
		*/
		static injectData(hairStyles, facialHair) {
			this.hairStylesData = hairStyles;
			this.facialHairData = facialHair;
		}
		static get HAIR_STYLES() {
			if (!this.hairStylesData) throw new Error("PortraitStyles: Hair styles data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.hairStylesData.styles;
		}
		static get FACIAL_HAIR_STYLES() {
			if (!this.facialHairData) throw new Error("PortraitStyles: Facial hair data not loaded! Import from the package root (it injects the bundled data) or call injectData().");
			return this.facialHairData.styles;
		}
	};
	function getHairStyle(type) {
		const styles = PortraitStylesData.HAIR_STYLES;
		return styles[type] || styles.short;
	}
	function getFacialHairStyle(type) {
		const styles = PortraitStylesData.FACIAL_HAIR_STYLES;
		return styles[type] || styles.none;
	}
	// src/data.ts
	/**
	* Bundled avatar data (face templates, jobs, names, palettes, hair). Importing
	* this module injects it into the data holders; the package root imports it,
	* so `import { ... } from 'avatar-gen'` is ready to draw with no setup.
	* Call the holders' injectData() afterwards to swap in your own data.
	*/
	function loadBundledData() {
		PortraitTemplatesData.injectData(face_templates_default, job_configs_default, name_pools_default, procedural_config_default);
		PortraitPalettesData.injectData(color_palettes_default);
		PortraitStylesData.injectData(hair_styles_default, facial_hair_default);
	}
	loadBundledData();
	// src/core/SeededRNG.ts
	/**
	* SeededRNG - Deterministic random number generator for multiplayer synchronization
	*
	* Uses a Linear Congruential Generator (LCG) algorithm which is fast and provides
	* good enough randomness for game mechanics while being fully deterministic.
	*
	* Usage:
	*   const rng = new SeededRNG(12345);
	*   const value = rng.random();        // 0 to 1
	*   const chance = rng.chance(0.3);    // 30% chance to return true
	*   const pick = rng.pick([a, b, c]);  // Random element from array
	*/
	var SeededRNG = class SeededRNG {
		static {
			this.A = 1103515245;
		}
		static {
			this.C = 12345;
		}
		static {
			this.M = 2147483648;
		}
		constructor(seed) {
			this.seed = Math.abs(Math.floor(seed)) || 1;
		}
		/**
		* Get current seed value (useful for saving/restoring state)
		*/
		getSeed() {
			return this.seed;
		}
		/**
		* Set seed value (useful for restoring state or resyncing)
		*/
		setSeed(seed) {
			this.seed = Math.abs(Math.floor(seed)) || 1;
		}
		/**
		* Generate next random number between 0 (inclusive) and 1 (exclusive)
		*/
		random() {
			this.seed = (SeededRNG.A * this.seed + SeededRNG.C) % SeededRNG.M;
			return this.seed / SeededRNG.M;
		}
		/**
		* Generate random number in range [min, max)
		*/
		range(min, max) {
			return min + this.random() * (max - min);
		}
		/**
		* Generate random integer in range [min, max] (inclusive)
		*/
		int(min, max) {
			return Math.floor(this.range(min, max + 1));
		}
		/**
		* Return true with given probability (0-1)
		*/
		chance(probability) {
			return this.random() < probability;
		}
		/**
		* Pick random element from array
		*/
		pick(array) {
			if (array.length === 0) return void 0;
			return array[Math.floor(this.random() * array.length)];
		}
		/**
		* Shuffle array in place using Fisher-Yates algorithm
		*/
		shuffle(array) {
			for (let i = array.length - 1; i > 0; i--) {
				const j = Math.floor(this.random() * (i + 1));
				[array[i], array[j]] = [array[j], array[i]];
			}
			return array;
		}
		/**
		* Create a new RNG with a seed derived from this one
		* Useful for creating deterministic sub-sequences
		*/
		fork() {
			return new SeededRNG(Math.floor(this.random() * SeededRNG.M));
		}
		/**
		* Generate a seed from a string (useful for zone-based seeding)
		*/
		static seedFromString(str) {
			let hash = 0;
			for (let i = 0; i < str.length; i++) {
				const char = str.charCodeAt(i);
				hash = (hash << 5) - hash + char;
				hash = hash & hash;
			}
			return Math.abs(hash) || 1;
		}
		/**
		* Create RNG seeded from current timestamp + entity ID
		* For multiplayer: server should generate and broadcast the seed instead
		*/
		static forEntity(entityId, timestamp) {
			const time = timestamp ?? Date.now();
			const seed = SeededRNG.seedFromString(`${entityId}-${time}`);
			return new SeededRNG(seed);
		}
	};
	// src/portrait/layers/scenes.ts
	var S$3 = 64;
	function hash2(x, y, seed) {
		let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ seed;
		n = Math.imul(n ^ n >>> 13, 1274126177);
		return ((n ^ n >>> 16) >>> 0) / 4294967296;
	}
	function hex(r, g, b) {
		const c = (n) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, "0");
		return `#${c(r)}${c(g)}${c(b)}`;
	}
	function fill(buf, color) {
		buf.fillRect(0, 0, S$3, S$3, color);
	}
	function stars(buf, seed, count, tone = 200) {
		for (let i = 0; i < count; i++) {
			const x = Math.floor(hash2(i, 1, seed) * S$3);
			const y = Math.floor(hash2(i, 2, seed) * 40);
			const v = tone + Math.floor(hash2(i, 3, seed) * 55);
			buf.setPixel(x, y, hex(v, v, v + 8));
			if (hash2(i, 4, seed) > .82) buf.setPixel(x + 1, y, hex(v - 40, v - 40, v - 20));
		}
	}
	function vignette(buf, strength = .35) {
		const cx = 32;
		const cy = 28;
		for (let y = 0; y < S$3; y++) for (let x = 0; x < S$3; x++) {
			const dx = (x - cx) / 36;
			const dy = (y - cy) / 40;
			const d = Math.sqrt(dx * dx + dy * dy);
			if (d < .7) continue;
			const a = Math.min(.55, (d - .7) * strength);
			buf.setPixel(x, y, "#000000", a);
		}
	}
	function paintGradient(buf, baseColor) {
		let br = 15, bg = 20, bb = 35;
		if (baseColor && baseColor.startsWith("#") && baseColor.length >= 7) {
			br = parseInt(baseColor.slice(1, 3), 16);
			bg = parseInt(baseColor.slice(3, 5), 16);
			bb = parseInt(baseColor.slice(5, 7), 16);
		}
		for (let y = 0; y < S$3; y++) {
			const t = y / S$3;
			buf.fillRect(0, y, S$3, 1, hex(Math.floor(br * .55 + t * br * .55), Math.floor(bg * .55 + t * bg * .55), Math.floor(bb * .55 + t * bb * .55)));
		}
	}
	function paintBlur(buf, seed) {
		for (let y = 0; y < S$3; y++) for (let x = 0; x < S$3; x++) {
			const n1 = hash2(Math.floor(x * .18), Math.floor(y * .18), seed);
			const n2 = hash2(Math.floor(x * .08 + 9), Math.floor(y * .08 + 4), seed + 17);
			const v = n1 * .55 + n2 * .45;
			buf.setPixel(x, y, hex(Math.floor(10 + v * 22), Math.floor(14 + v * 28), Math.floor(32 + v * 40)));
		}
		stars(buf, seed, 28, 170);
		const rng = new SeededRNG(seed ^ 20973 || 1);
		const n = 3 + rng.int(0, 2);
		for (let i = 0; i < n; i++) {
			const bx = rng.int(0, S$3);
			const by = rng.int(0, 22);
			const rad = 3 + rng.int(0, 5);
			for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
				const d = Math.sqrt(dx * dx + dy * dy);
				if (d > rad) continue;
				buf.setPixel(bx + dx, by + dy, "#5080b0", (1 - d / rad) * .12);
			}
		}
		vignette(buf, .4);
	}
	function paintNebula(buf, seed) {
		fill(buf, "#080614");
		stars(buf, seed, 46, 190);
		for (let y = 0; y < 42; y++) for (let x = 0; x < S$3; x++) {
			const n = hash2(Math.floor(x * .12), Math.floor(y * .1), seed + 3);
			const n2 = hash2(Math.floor(x * .05 + 4), Math.floor(y * .07), seed + 9);
			const w = n * .65 + n2 * .35;
			if (w < .42) continue;
			const t = (w - .42) / .58;
			const a = t * (x < 20 || x > 44 ? .55 : .22);
			const col = hash2(Math.floor(x * .04), 0, seed) > .55 ? hex(40 + t * 90, 20 + t * 40, 80 + t * 100) : hex(70 + t * 80, 20 + t * 30, 70 + t * 50);
			buf.setPixel(x, y, col, a);
		}
		vignette(buf, .28);
	}
	function paintHangar(buf, seed) {
		fill(buf, "#12161c");
		buf.fillRect(0, 0, S$3, 10, "#1a2028");
		buf.fillRect(0, 10, S$3, 1, "#2a323c");
		for (let i = 0; i < 4; i++) {
			const x = 4 + i * 16;
			buf.fillRect(x, 2, 10, 2, "#d8c878");
			buf.fillRect(x + 1, 4, 8, 1, "#8a7840");
			buf.fillRect(x + 2, 5, 6, 6, "#d8c878", .08);
		}
		for (let x of [
			1,
			4,
			59,
			62
		]) {
			buf.fillRect(x, 11, 2, 40, "#2a323c");
			buf.fillRect(x, 11, 1, 40, "#3a4450");
		}
		buf.fillRect(2, 18, 12, 5, "#0c1014");
		buf.fillRect(4, 16, 8, 3, "#0c1014");
		buf.fillRect(8, 14, 4, 3, "#181e26");
		if (hash2(3, 7, seed) > .4) buf.setPixel(10, 15, "#80c8e0");
		buf.fillRect(0, 58, S$3, 6, "#181c22");
		buf.fillRect(0, 58, S$3, 1, "#3a4450");
		vignette(buf, .32);
	}
	function paintCockpit(buf, seed) {
		fill(buf, "#05080e");
		stars(buf, seed + 2, 40, 200);
		buf.fillRect(0, 0, S$3, 5, "#1c222c");
		buf.fillRect(0, 0, 5, 40, "#1c222c");
		buf.fillRect(59, 0, 5, 40, "#1c222c");
		buf.fillRect(0, 4, S$3, 1, "#3a4454");
		buf.fillRect(4, 0, 1, 40, "#3a4454");
		buf.fillRect(59, 0, 1, 40, "#3a4454");
		buf.fillRect(30, 5, 2, 18, "#1c222c");
		buf.fillRect(30, 5, 2, 1, "#4a5868");
		for (let i = 0; i < 5; i++) buf.fillRect(8 + i * 11, 8, 3, 1, "#40c8a0", .45);
		buf.fillRect(7, 20, 1, 8, "#40c8a0", .35);
		buf.fillRect(56, 20, 1, 8, "#40c8a0", .35);
		buf.fillRect(0, 38, S$3, 4, "#141820");
		buf.fillRect(0, 38, S$3, 1, "#3a90b0");
		for (let i = 0; i < 6; i++) {
			const x = 6 + i * 10;
			buf.fillRect(x, 40, 4, 2, hash2(i, 1, seed) > .5 ? "#38c070" : "#c04040");
		}
		vignette(buf, .25);
	}
	function paintCantina(buf, seed) {
		fill(buf, "#1a1210");
		buf.fillRect(0, 0, S$3, 36, "#2a1a14");
		for (let y = 4; y < 34; y += 6) buf.fillRect(0, y, S$3, 1, "#3a241c");
		buf.fillRect(0, 14, 14, 2, "#4a3024");
		buf.fillRect(50, 14, 14, 2, "#4a3024");
		const bottle = (x, h, c) => {
			buf.fillRect(x, 14 - h, 2, h, c);
			buf.setPixel(x, 13 - h, "#d8c878");
		};
		bottle(2, 6, "#4a2030");
		bottle(5, 8, "#204030");
		bottle(8, 5, "#403018");
		bottle(54, 7, "#4a2030");
		bottle(57, 5, "#203848");
		bottle(60, 8, "#403018");
		buf.fillRect(29, 0, 6, 2, "#3a2a20");
		buf.fillRect(31, 2, 2, 4, "#c8a040");
		buf.fillRect(24, 6, 16, 1, "#c8a040", .15);
		for (let y = 8; y < 28; y++) buf.fillRect(20, y, 24, 1, "#c87830", .04);
		if (hash2(2, 2, seed) > .5) buf.fillRect(1, 20, 3, 4, "#80c8e0", .25);
		vignette(buf, .38);
	}
	function paintStation(buf, seed) {
		fill(buf, "#141820");
		buf.fillRect(0, 0, S$3, 8, "#1c222c");
		for (let x = 6; x < S$3; x += 14) {
			buf.fillRect(x, 1, 8, 2, "#d0d8e0", .55);
			buf.fillRect(x + 1, 3, 6, 5, "#d0d8e0", .08);
		}
		for (let x of [
			0,
			3,
			60,
			63
		]) buf.fillRect(x, 8, 2, 46, "#2a323c");
		buf.fillRect(6, 8, 1, 36, "#3a4450");
		buf.fillRect(57, 8, 1, 36, "#3a4450");
		buf.fillRect(7, 12, 6, 10, "#1a222c");
		buf.fillRect(51, 12, 6, 10, "#1a222c");
		buf.fillRect(8, 14, 4, 2, hash2(1, 1, seed) > .5 ? "#40a0c8" : "#38c070", .5);
		buf.fillRect(52, 14, 4, 2, "#40a0c8", .35);
		buf.fillRect(0, 56, S$3, 2, "#c8a040", .35);
		vignette(buf, .3);
	}
	function paintEngine(buf, seed) {
		fill(buf, "#140c0a");
		for (let y = 0; y < 40; y++) {
			const t = y / 40;
			buf.fillRect(0, y, S$3, 1, hex(Math.floor(40 + t * 40), Math.floor(12 + t * 8), Math.floor(8)), .55);
		}
		for (const x of [
			2,
			5,
			58,
			61
		]) {
			buf.fillRect(x, 0, 2, 48, "#3a3430");
			buf.fillRect(x, 10, 2, 2, "#6a6058");
			buf.fillRect(x, 24, 2, 2, "#6a6058");
		}
		for (let x = 0; x < S$3; x += 6) {
			buf.fillRect(x, 8, 3, 3, "#c8a020");
			buf.fillRect(x + 3, 8, 3, 3, "#1a1208");
		}
		buf.fillRect(8, 18, 4, 8, "#e07020", .45);
		buf.fillRect(52, 18, 4, 8, "#e07020", .45);
		if (hash2(4, 4, seed) > .4) buf.fillRect(30, 2, 4, 4, "#e8a040", .35);
		vignette(buf, .4);
	}
	function paintPlanet(buf, seed) {
		const dusk = hash2(0, 0, seed) > .5;
		for (let y = 0; y < 30; y++) {
			const t = y / 30;
			buf.fillRect(0, y, S$3, 1, dusk ? hex(Math.floor(40 + t * 50), Math.floor(20 + t * 16), Math.floor(50 + t * 10)) : hex(Math.floor(30 + t * 20), Math.floor(50 + t * 40), Math.floor(90 - t * 20)));
		}
		stars(buf, seed, dusk ? 22 : 8, 210);
		for (let x = 0; x < S$3; x++) {
			const h = 4 + Math.floor(hash2(Math.floor(x / 5), 2, seed) * 8);
			buf.fillRect(x, 30 - h, 1, h, dusk ? "#2a1820" : "#204030");
		}
		buf.fillRect(0, 30, S$3, 34, dusk ? "#241810" : "#2a3820");
		buf.fillRect(0, 30, S$3, 1, dusk ? "#6a4030" : "#508060");
		vignette(buf, .28);
	}
	function paintBridge(buf, seed) {
		fill(buf, "#060a12");
		stars(buf, seed, 50, 210);
		buf.fillRect(0, 0, S$3, 4, "#243040");
		buf.fillRect(0, 0, 4, 36, "#243040");
		buf.fillRect(60, 0, 4, 36, "#243040");
		buf.fillRect(0, 3, S$3, 1, "#4a6070");
		const px0 = 44;
		const py0 = 14;
		for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
			if (dx * dx + dy * dy > 49) continue;
			if (dx < -1) continue;
			buf.setPixel(px0 + dx, py0 + dy, "#3a6088");
			if (dx > 2) buf.setPixel(px0 + dx, py0 + dy, "#68a0c8");
		}
		buf.fillRect(0, 36, S$3, 6, "#1a222c");
		buf.fillRect(0, 36, S$3, 1, "#50b0d0");
		for (let i = 0; i < 8; i++) buf.fillRect(4 + i * 7, 38, 3, 2, hash2(i, 8, seed) > .45 ? "#40d080" : "#206040");
		vignette(buf, .22);
	}
	function paintCargo(buf, seed) {
		fill(buf, "#16140e");
		buf.fillRect(0, 0, S$3, 8, "#201c14");
		buf.fillRect(26, 1, 12, 2, "#e8d080");
		buf.fillRect(28, 3, 8, 8, "#e8d080", .1);
		const crate = (x, y, w, h) => {
			buf.fillRect(x, y, w, h, "#6a5030");
			buf.fillRect(x, y, w, 1, "#8a6c40");
			buf.fillRect(x, y + h - 1, w, 1, "#4a3820");
			buf.fillRect(x + 1, y + 2, w - 2, 1, "#3a2818");
		};
		crate(0, 20, 12, 10);
		crate(1, 12, 10, 8);
		crate(52, 18, 12, 12);
		crate(54, 10, 10, 8);
		if (hash2(1, 9, seed) > .4) buf.fillRect(3, 14, 4, 2, "#c04040");
		if (hash2(2, 9, seed) > .4) buf.fillRect(56, 12, 4, 2, "#c8a020");
		buf.fillRect(0, 56, S$3, 8, "#1c1810");
		vignette(buf, .34);
	}
	function paintNightcity(buf, seed) {
		for (let y = 0; y < 28; y++) {
			const t = y / 28;
			buf.fillRect(0, y, S$3, 1, hex(Math.floor(18 + t * 30), Math.floor(10 + t * 12), Math.floor(40 + t * 20)));
		}
		stars(buf, seed, 16, 200);
		const tower = (x, top, w) => {
			buf.fillRect(x, top, w, 40 - top, "#0e1018");
			for (let wy = top + 2; wy < 36; wy += 3) for (let wx = x + 1; wx < x + w - 1; wx += 2) if (hash2(wx, wy, seed) > .55) buf.setPixel(wx, wy, hash2(wx, wy, seed + 1) > .5 ? "#e8c860" : "#60b0e0");
		};
		tower(0, 10, 8);
		tower(7, 16, 6);
		tower(51, 14, 6);
		tower(56, 8, 8);
		buf.fillRect(0, 27, S$3, 2, "#c86040", .25);
		buf.fillRect(0, 29, S$3, 35, "#0a0c12");
		vignette(buf, .3);
	}
	// src/universe/universe.mjs
	/** Bumped by one on every change to this file's data. A copy says which it is. */
	var VERSION = 18;
	/**
	* The six factions. colour: the one colour a side is known by everywhere (flags, names, standings). emblem: its sign in
	* words. mark: the shape it wears on the chest. home: its home station. family, glass, door: how it builds its ships
	* (rounded or straight hulls, the canopy's cut, how the airlock opens).
	*/
	var FACTIONS = {
		settlers: {
			name: "Settlers",
			short: "SET",
			colour: "#6ecf7a",
			emblem: "shield and sprout",
			mark: "leaf",
			motto: "WE CAME TO BUILD. WE STAY TO KEEP IT.",
			home: "Settlers Home",
			family: "round",
			glass: "bubble",
			door: "plug"
		},
		corp: {
			name: "Corp",
			short: "CORP",
			colour: "#3d8fd4",
			emblem: "hexagon and chevrons",
			mark: "rank",
			motto: "EVERY SECTOR IS AN ASSET.",
			home: "Corp Home",
			family: "straight",
			glass: "raked",
			door: "blast"
		},
		pirates: {
			name: "Pirates",
			short: "PIR",
			colour: "#c83a48",
			emblem: "triangle and skull",
			mark: "sash",
			motto: "TAKE WHAT FLIES. BURN WHAT DOES NOT.",
			home: "Pirates Home",
			family: "round",
			glass: "bands",
			door: "iris"
		},
		cult: {
			name: "Cult",
			short: "CULT",
			colour: "#8a4ec8",
			emblem: "triangle and eye",
			mark: "medallion",
			motto: "THE GATE WATCHES. WE ANSWER.",
			home: "Cult Home",
			family: "round",
			glass: "slit",
			door: "iris"
		},
		nomads: {
			name: "Nomads",
			short: "NOM",
			colour: "#d4893a",
			emblem: "diamond and compass star",
			mark: "wrap",
			motto: "NO HOME BUT THE WAY.",
			home: "Nomads Home",
			family: "straight",
			glass: "bomber",
			door: "blast"
		},
		independent: {
			name: "Mercenaries",
			short: "MERC",
			colour: "#7a8490",
			emblem: "square and crossed blades",
			mark: "patch",
			motto: "FREEPORT IS OURS. THE REST IS PAY.",
			home: "Freeport",
			family: "straight",
			glass: "plain",
			door: "double"
		}
	};
	/** Other ids the sixth faction goes by. Resolve any id through factionId(). */
	var FACTION_ALIAS = {
		merc: "independent",
		mercenaries: "independent"
	};
	/** Paint a ship wears over a faction's lines without being a faction of its own. The police fly Corp hulls. */
	var LIVERIES = { police: {
		name: "Police",
		short: "POL",
		colour: "#1e5aff",
		base: "corp"
	} };
	/** What a ship is for. The word is what a register prints. */
	var ROLES = {
		trade: "Merchant",
		war: "Warship",
		law: "Patrol"
	};
	/** The cuts of cockpit glass, the ways an airlock opens, the two families of hull lines, the four cockpit trims. */
	var GLASS$1 = [
		"bubble",
		"raked",
		"plain",
		"bands",
		"slit",
		"bomber",
		"wrap"
	];
	var DOORS = [
		"plug",
		"blast",
		"iris",
		"double",
		"hinged"
	];
	var FAMILIES = ["round", "straight"];
	var TRIMS$1 = [
		"civilian",
		"utility",
		"military",
		"luxury"
	];
	/** The rooms a ship is made of, and what a panel calls each. crewed: it needs a crew, and so air, to work. */
	var ROOMS = {
		bridge: {
			name: "Bridge",
			label: "BRIDGE",
			crewed: true
		},
		reactor: {
			name: "Reactor",
			label: "REACTOR",
			crewed: false
		},
		engine: {
			name: "Engine",
			label: "ENGINE",
			crewed: false
		},
		weapons: {
			name: "Weapons",
			label: "GUNS",
			crewed: true
		},
		fuel: {
			name: "Fuel",
			label: "FUEL",
			crewed: false
		},
		cargo: {
			name: "Cargo",
			label: "CARGO",
			crewed: false
		},
		crew: {
			name: "Crew",
			label: "CREW",
			crewed: true
		}
	};
	/**
	* The cockpits: four ships and a space car. craft: "ship" or "car" (a car is not a ship: SHIP_COCKPITS and SHIP_IDS
	* leave it out). name: her designation (the type's letters and her length in metres). type: the designation spelled
	* out. trim: her cockpit's fit. hull: her hull's id in ship-gen (the car's too: ship-gen draws her from outside). len: metres. family,
	* glass, door: as a faction's. ink: the colour of her instruments. maker: whose lines she has. field: who flies her.
	* In the order a picker shows them.
	*/
	var COCKPITS = {
		cockpit1: {
			craft: "ship",
			name: "PC-17",
			type: "Patrol Craft",
			trim: "civilian",
			hull: "civix",
			len: 17.7,
			family: "round",
			glass: "bubble",
			door: "plug",
			ink: "#ffb030",
			role: "war",
			maker: "settlers",
			field: ["settlers", "independent"]
		},
		cockpit6: {
			craft: "ship",
			name: "DE-32",
			type: "Destroyer Escort",
			trim: "utility",
			hull: "takoma",
			len: 32.3,
			family: "straight",
			glass: "bomber",
			door: "blast",
			ink: "#3cdc64",
			role: "war",
			maker: "nomads",
			field: ["nomads", "settlers"]
		},
		cockpit4: {
			craft: "ship",
			name: "FF-37",
			type: "Frigate",
			trim: "military",
			hull: "silvrado",
			len: 37.4,
			family: "round",
			glass: "bands",
			door: "iris",
			ink: "#ff5040",
			role: "war",
			maker: "pirates",
			field: ["pirates", "cult"]
		},
		cockpit5: {
			craft: "ship",
			name: "PG-27",
			type: "Patrol Gunboat",
			trim: "luxury",
			hull: "aurum",
			len: 27.4,
			family: "straight",
			glass: "raked",
			door: "double",
			ink: "#ffd890",
			role: "war",
			maker: "corp",
			field: ["corp", "independent"]
		},
		car: {
			craft: "car",
			name: "HC-5",
			type: "Hardtop Cruiser",
			trim: "civilian",
			hull: "hardtop",
			len: 5.4,
			family: "round",
			glass: "wrap",
			door: "hinged",
			ink: "#22b0a4",
			role: "trade",
			maker: "settlers",
			field: ["settlers", "independent"]
		}
	};
	/**
	* The ship types, smallest first. len: metres. role: a key of ROLES. maker: who builds her (the paint and lines she
	* wears unless someone else flies her). field: who flies her, the maker first. livery: paint she always wears.
	*/
	var SHIP_TYPES = {
		shuttle: {
			name: "Shuttle",
			len: 8,
			role: "trade",
			maker: "settlers",
			field: ["settlers", "independent"]
		},
		courier: {
			name: "Courier",
			len: 10,
			role: "trade",
			maker: "nomads",
			field: ["nomads", "independent"]
		},
		tug: {
			name: "Tug",
			len: 13,
			role: "trade",
			maker: "pirates",
			field: ["pirates", "nomads"]
		},
		fighter: {
			name: "Fighter",
			len: 15,
			role: "war",
			maker: "pirates",
			field: [
				"pirates",
				"cult",
				"corp"
			]
		},
		cutter: {
			name: "Cutter",
			len: 15,
			role: "law",
			maker: "corp",
			field: ["corp"],
			livery: "police"
		},
		interceptor: {
			name: "Interceptor",
			len: 19,
			role: "law",
			maker: "corp",
			field: ["corp"],
			livery: "police"
		},
		hauler: {
			name: "Hauler",
			len: 20,
			role: "trade",
			maker: "pirates",
			field: [
				"pirates",
				"nomads",
				"settlers"
			]
		},
		gunship: {
			name: "Gunship",
			len: 21,
			role: "war",
			maker: "pirates",
			field: [
				"pirates",
				"corp",
				"cult"
			]
		},
		freighter: {
			name: "Freighter",
			len: 26,
			role: "trade",
			maker: "nomads",
			field: ["nomads", "settlers"]
		},
		corvette: {
			name: "Corvette",
			len: 27,
			role: "war",
			maker: "corp",
			field: ["corp", "cult"]
		},
		destroyer: {
			name: "Destroyer",
			len: 30,
			role: "war",
			maker: "corp",
			field: ["corp", "cult"]
		},
		tanker: {
			name: "Tanker",
			len: 30,
			role: "trade",
			maker: "nomads",
			field: ["nomads", "corp"]
		},
		bulker: {
			name: "Bulker",
			len: 33,
			role: "trade",
			maker: "settlers",
			field: ["settlers", "nomads"]
		},
		frigate: {
			name: "Frigate",
			len: 35,
			role: "war",
			maker: "corp",
			field: ["corp", "cult"]
		},
		cruiser: {
			name: "Cruiser",
			len: 42,
			role: "war",
			maker: "cult",
			field: ["cult", "corp"]
		}
	};
	/**
	* What each cockpit is painted in, dark to light: hull (the cabin walls), frame (the window frames; from outside, her
	* hull plating), steel (the fittings), accent (the hazard stripes; from outside, her trim) and face (her dials). One
	* place for them, so the cockpit inside, the ship outside and a portrait's backdrop are the same colours.
	*/
	var COCKPIT_PAINT = {
		cockpit1: {
			hull: [
				"#0a0706",
				"#140e0c",
				"#1e1512",
				"#2a1d19",
				"#382722",
				"#48332c",
				"#5e443a"
			],
			frame: [
				"#13080d",
				"#2e1510",
				"#47221a",
				"#79463b",
				"#9f5f4d",
				"#c49186",
				"#ecc8b8"
			],
			steel: [
				"#120f10",
				"#221d1f",
				"#3a3336",
				"#5b5256",
				"#7a7173",
				"#9c9596",
				"#d4cfd0"
			],
			accent: [
				"#1a0e08",
				"#c8782c",
				"#f0b070"
			],
			face: "#0c0a0b"
		},
		cockpit6: {
			hull: [
				"#06070b",
				"#0d0f15",
				"#14171f",
				"#1c202b",
				"#262b38",
				"#323848",
				"#434a5e"
			],
			frame: [
				"#0b0d14",
				"#1e2638",
				"#34405a",
				"#4a5a7c",
				"#5c6d91",
				"#8494b6",
				"#c4cfe6"
			],
			steel: [
				"#0c0c0c",
				"#1c1c1c",
				"#2e2e2e",
				"#434343",
				"#5b5b5b",
				"#737373",
				"#9c9596"
			],
			accent: [
				"#1a1206",
				"#d89a1c",
				"#f2c040"
			],
			face: "#0a0c0a"
		},
		cockpit4: {
			hull: [
				"#050506",
				"#0b090a",
				"#111112",
				"#191a1b",
				"#212121",
				"#2c2a29",
				"#3a3634"
			],
			frame: [
				"#0b090a",
				"#2a201c",
				"#56443b",
				"#6f5951",
				"#816962",
				"#98857b",
				"#c9b9ad"
			],
			steel: [
				"#0d0d0d",
				"#1e1e1e",
				"#2f2f2f",
				"#444444",
				"#585858",
				"#716865",
				"#9a9290"
			],
			accent: [
				"#140606",
				"#b8281c",
				"#e85040"
			],
			face: "#080606"
		},
		cockpit5: {
			hull: [
				"#05060a",
				"#0a0c13",
				"#10131c",
				"#171b26",
				"#1f2532",
				"#2a3140",
				"#384154"
			],
			frame: [
				"#0a0c10",
				"#1c2228",
				"#2e3842",
				"#46525e",
				"#5e6c78",
				"#8a98a4",
				"#cfd8de"
			],
			steel: [
				"#140f06",
				"#2c210c",
				"#4e3a14",
				"#7a5a1e",
				"#a8822c",
				"#d4ac48",
				"#f4dc90"
			],
			accent: [
				"#140f06",
				"#a8822c",
				"#f4dc90"
			],
			face: "#d8ccaa"
		},
		car: {
			hull: [
				"#071615",
				"#0d2624",
				"#163a37",
				"#20524c",
				"#2e6c63",
				"#44897d",
				"#68aa9b"
			],
			frame: [
				"#121418",
				"#2a2e36",
				"#4c535e",
				"#7a828e",
				"#a6aeb8",
				"#d2d8de",
				"#f4f6f8"
			],
			steel: [
				"#24272c",
				"#3a3e44",
				"#52575e",
				"#6c7178",
				"#868b92",
				"#a2a6ac",
				"#c0c3c7"
			],
			accent: [
				"#2a0808",
				"#c02428",
				"#ff9480"
			],
			face: "#050c06"
		}
	};
	/**
	* What a side paints her ships in, dark to light: plating (her hull from outside; inside, her window frames), trim (her
	* stripes) and lamp (the light in her ports). police is the livery's. One place for them: the ship outside and a type's
	* cabin inside are the same colours.
	*/
	var SHIP_PAINT = {
		settlers: {
			plating: [
				"#0d130f",
				"#1b281e",
				"#2f4233",
				"#4a634d",
				"#6d8a6c",
				"#9cb894",
				"#d8e8cc"
			],
			trim: [
				"#3d2a0c",
				"#d08a2a",
				"#ffd07a"
			],
			lamp: "#fff2b0"
		},
		corp: {
			plating: [
				"#0a0e1a",
				"#161f33",
				"#24324e",
				"#394e70",
				"#587398",
				"#86a2c0",
				"#c8dcea"
			],
			trim: [
				"#6a2a14",
				"#c8541e",
				"#ffa050"
			],
			lamp: "#ffe9a8"
		},
		pirates: {
			plating: [
				"#140b0e",
				"#2b1517",
				"#4a211c",
				"#6e3324",
				"#965032",
				"#c07a4c",
				"#eab884"
			],
			trim: [
				"#3a3a30",
				"#8a8a70",
				"#e8e4c0"
			],
			lamp: "#7dffd8"
		},
		cult: {
			plating: [
				"#08070d",
				"#13111b",
				"#201d2c",
				"#322e42",
				"#4b465e",
				"#6f6a84",
				"#a29eb4"
			],
			trim: [
				"#5a0f1c",
				"#b01e2c",
				"#ff5a48"
			],
			lamp: "#ff8a6a"
		},
		nomads: {
			plating: [
				"#12100a",
				"#272213",
				"#433a1f",
				"#655a2e",
				"#8c7f44",
				"#b6a868",
				"#e6da9c"
			],
			trim: [
				"#17404a",
				"#2e7a84",
				"#7fd4d0"
			],
			lamp: "#ffd98a"
		},
		independent: {
			plating: [
				"#0b0c0e",
				"#17191d",
				"#272b31",
				"#3b4048",
				"#555c66",
				"#7b838e",
				"#b3bac2"
			],
			trim: [
				"#3a2e08",
				"#c8a020",
				"#f4dc6a"
			],
			lamp: "#fff2b0"
		},
		police: {
			plating: [
				"#0a0e16",
				"#1a2230",
				"#39465a",
				"#7e8ea2",
				"#c2ccd6",
				"#e6ecf2",
				"#ffffff"
			],
			trim: [
				"#0c2a8a",
				"#1e5aff",
				"#8ab4ff"
			],
			lamp: "#fff2b0"
		}
	};
	/**
	* Every ship type's own cockpit, by type id: one cockpit a type, whoever flies her (another side repaints it: cabinPaint).
	* after: the working vehicle her windows and her instruments are taken from. trim: her cockpit's fit. ink: the colour of
	* her instruments. tint: a colour her frames are warmed with and how much of it (0 to 1), so two ships of one maker are
	* not one colour; null for her maker's plain plating.
	*/
	var TYPE_COCKPITS = {
		shuttle: {
			after: "Minibus",
			trim: "civilian",
			ink: "#ffb84a",
			tint: null
		},
		courier: {
			after: "Bush plane",
			trim: "utility",
			ink: "#7fe0a0",
			tint: null
		},
		tug: {
			after: "Harbour tug",
			trim: "utility",
			ink: "#ff9a3c",
			tint: null
		},
		fighter: {
			after: "Birdcage fighter",
			trim: "military",
			ink: "#ff5040",
			tint: ["#5a1418", .3]
		},
		cutter: {
			after: "Police helicopter",
			trim: "utility",
			ink: "#6ab8ff",
			tint: null
		},
		interceptor: {
			after: "Jet fighter",
			trim: "military",
			ink: "#8ad0ff",
			tint: ["#9ab0d0", .25]
		},
		hauler: {
			after: "Cab-over truck",
			trim: "utility",
			ink: "#ffc040",
			tint: ["#a8641c", .3]
		},
		gunship: {
			after: "Attack helicopter",
			trim: "military",
			ink: "#9ad84a",
			tint: ["#2a2c22", .5]
		},
		freighter: {
			after: "Cargo plane",
			trim: "utility",
			ink: "#e8c860",
			tint: ["#b0541c", .3]
		},
		corvette: {
			after: "Patrol boat",
			trim: "military",
			ink: "#5ad0e0",
			tint: null
		},
		destroyer: {
			after: "High speed train",
			trim: "military",
			ink: "#ff7a40",
			tint: ["#8a94a0", .4]
		},
		tanker: {
			after: "Supertanker",
			trim: "utility",
			ink: "#b8e060",
			tint: ["#4a6a3a", .3]
		},
		bulker: {
			after: "Combine harvester",
			trim: "civilian",
			ink: "#f0d040",
			tint: ["#c8a020", .3]
		},
		frigate: {
			after: "Airliner",
			trim: "luxury",
			ink: "#70d8c8",
			tint: ["#141c40", .35]
		},
		cruiser: {
			after: "Battleship",
			trim: "military",
			ink: "#c890ff",
			tint: null
		}
	};
	/** The fittings of a type's cabin, dark to light, and her dial face: the same in every paint. */
	var CABIN_STEEL = [
		"#0d0d0d",
		"#1e1e1e",
		"#2f2f2f",
		"#444444",
		"#5b5b5b",
		"#737373",
		"#9c9596"
	];
	var CABIN_FACE = "#0a0c0a";
	/** The cockpits that are ships (the space car is not), in COCKPITS order. */
	var SHIP_COCKPITS = Object.keys(COCKPITS).filter((id) => COCKPITS[id].craft === "ship");
	/** Every ship there is: the types, then the cockpit ships (by cockpit id). The space car is not a ship. */
	var SHIP_IDS = [...Object.keys(SHIP_TYPES), ...SHIP_COCKPITS];
	/**
	* The universes. home is the one the six sides fight over; each other one is reached through a wormhole (WORMHOLES).
	* about: one line on what it is.
	*/
	var UNIVERSES = {
		home: {
			name: "Home",
			about: "Six sides, one lane, and a war whose sectors change hands every week."
		},
		tidewar: {
			name: "Tidewar",
			about: "A world of coasts and fleets."
		},
		crush: {
			name: "Crush Depth",
			about: "A sea war, on the water and under it."
		}
	};
	/**
	* The galaxies, by id. universe: which it is in. zone: what you are in for there (safe, contested, lawless). at: its
	* middle on a map of its universe, [x, y] as parts of the map's width and height, y down.
	*/
	var GALAXIES = {
		front: {
			name: "The Front",
			universe: "home",
			zone: "contested",
			at: [.63, .43]
		},
		crossing: {
			name: "The Crossing",
			universe: "home",
			zone: "contested",
			at: [.385, .25]
		},
		homestead: {
			name: "The Homestead",
			universe: "home",
			zone: "safe",
			at: [.87, .24]
		},
		drift: {
			name: "The Drift",
			universe: "home",
			zone: "safe",
			at: [.85, .7]
		},
		shoals: {
			name: "The Red Shoals",
			universe: "home",
			zone: "lawless",
			at: [.14, .24]
		},
		coasts: {
			name: "The Coasts",
			universe: "tidewar",
			zone: "contested",
			at: [.5, .5]
		},
		deepwater: {
			name: "Deep Water",
			universe: "crush",
			zone: "contested",
			at: [.5, .5]
		}
	};
	/** The star systems, by id. galaxy: which it is in. at: where in its galaxy, [x, y] in a circle of radius 1, y down. */
	var SYSTEMS = {
		sixnames: {
			name: "Six Names",
			galaxy: "front",
			at: [.27, .1]
		},
		lantern: {
			name: "Lantern",
			galaxy: "crossing",
			at: [.22, .2]
		},
		milenine: {
			name: "Mile Nine",
			galaxy: "homestead",
			at: [.04, .12]
		},
		ochre: {
			name: "Ochre",
			galaxy: "drift",
			at: [.38, .42]
		},
		hesper: {
			name: "Hesper",
			galaxy: "drift",
			at: [-.32, -.34]
		},
		stormlight: {
			name: "Stormlight",
			galaxy: "shoals",
			at: [.3, -.24]
		},
		lastberth: {
			name: "Last Berth",
			galaxy: "front",
			at: [-.44, .02]
		},
		pilotlight: {
			name: "Pilot Light",
			galaxy: "crossing",
			at: [-.44, .34]
		},
		gravel: {
			name: "Gravel",
			galaxy: "drift",
			at: [.28, -.42]
		},
		fleetwater: {
			name: "Fleetwater",
			galaxy: "coasts",
			at: [0, 0]
		},
		homewaters: {
			name: "Home Waters",
			galaxy: "deepwater",
			at: [0, 0]
		}
	};
	/**
	* The links a ship jumps along, each a pair of systems, either way. The rule they were drawn by: systems of one galaxy
	* link to each other, and each galaxy links to its two nearest (a galaxy of several systems by the one that fits).
	*/
	var LINKS$1 = [
		["lantern", "sixnames"],
		["lantern", "stormlight"],
		["sixnames", "milenine"],
		["sixnames", "stormlight"],
		["sixnames", "ochre"],
		["milenine", "hesper"],
		["ochre", "hesper"],
		["sixnames", "lastberth"],
		["lantern", "pilotlight"],
		["ochre", "gravel"],
		["hesper", "gravel"]
	];
	/** The wormholes, by the universe each leads to. from: the home system it stands in. to: the system it comes out in. */
	var WORMHOLES = {
		tidewar: {
			from: "stormlight",
			to: "fleetwater"
		},
		crush: {
			from: "sixnames",
			to: "homewaters"
		}
	};
	/** The kinds of place. A region, a station and a planet are flown to; a deck is walked; a ship is a big ship that is a place of her own (CAPITALS has her under the same id): flown to, and walked aboard. */
	var PLACE_KINDS = [
		"region",
		"station",
		"planet",
		"deck",
		"ship"
	];
	/**
	* The atlas: every place, by id. kind: a PLACE_KINDS word. in: the place it stands in (a deck on its station, a
	* station in its region), or null. system: the star system it is in, where it is in one (what stands in it is there
	* too: systemOf). owner: the faction whose it is, or null. ships: the ships a deck is set aboard.
	* over: the planet a big ship is at home over. She sails: where she stands for a mission is stationOf(), and where
	* she is on a day when nobody says is whereOn(). about: one line on what it is.
	*/
	var PLACES = {
		deep: {
			name: "Open Space",
			kind: "region",
			in: null,
			owner: null,
			about: "Empty space between the lanes."
		},
		lane: {
			name: "Shipping Lane",
			kind: "region",
			in: null,
			system: "milenine",
			owner: null,
			about: "Traffic, advertising boards and the law."
		},
		belt: {
			name: "Asteroid Belt",
			kind: "region",
			in: null,
			system: "gravel",
			owner: null,
			about: "Rock and ore, and the mines cut into it."
		},
		yard: {
			name: "Scrapyard",
			kind: "region",
			in: null,
			system: "lastberth",
			owner: null,
			about: "Dead ships waiting for the breakers."
		},
		depot: {
			name: "Fuel Depot",
			kind: "region",
			in: null,
			system: "pilotlight",
			owner: null,
			about: "Tank farms adrift: one spark sets off the lot."
		},
		field: {
			name: "Minefield",
			kind: "region",
			in: null,
			system: "milenine",
			owner: null,
			about: "Mines left over from an old war."
		},
		freeport: {
			name: "Freeport",
			kind: "station",
			in: "lane",
			system: "lantern",
			owner: "independent",
			about: "The mercenaries' port on the lane, open to anyone who pays the berth."
		},
		dust: {
			name: "Dust",
			kind: "planet",
			in: null,
			system: "ochre",
			owner: null,
			about: "A desert world of ore camps under a hard sun."
		},
		frost: {
			name: "Frost",
			kind: "planet",
			in: null,
			system: "milenine",
			owner: null,
			about: "An ice world: stations in the polar dusk."
		},
		tide: {
			name: "Tide",
			kind: "planet",
			in: null,
			system: "stormlight",
			owner: null,
			about: "A storm-wrapped sea world of islands: six fleets in orbit, the war fought below (Landfall)."
		},
		cinder: {
			name: "Cinder",
			kind: "planet",
			in: null,
			system: "hesper",
			owner: null,
			about: "A lava world close to its star: foundries on black rock, beside rivers of fire."
		},
		verdance: {
			name: "Verdance",
			kind: "planet",
			in: null,
			system: "hesper",
			owner: null,
			about: "A garden world of farms and fens, and the water the Reach drinks."
		},
		hangar: {
			name: "Hangar Bay",
			kind: "deck",
			in: "freeport",
			owner: null,
			about: "Freeport's dock, where every ship is boarded."
		},
		arrivals: {
			name: "Arrivals Hall",
			kind: "deck",
			in: "freeport",
			owner: null,
			about: "Freeport's passenger hall."
		},
		admin: {
			name: "Admin Deck",
			kind: "deck",
			in: "freeport",
			owner: null,
			about: "Freeport's offices, over the long drop."
		},
		brig: {
			name: "The Brig",
			kind: "deck",
			in: "freeport",
			owner: null,
			about: "Freeport's cells."
		},
		cantina: {
			name: "The Cantina",
			kind: "deck",
			in: "freeport",
			owner: null,
			about: "Freeport's bar, where all six sides drink."
		},
		boarding: {
			name: "Boarding Action",
			kind: "deck",
			in: "lane",
			owner: null,
			ships: ["cockpit4", "cockpit6"],
			about: "Two ships alongside in the lane, joined by airlock tubes."
		},
		shipbreakers: {
			name: "Shipbreakers",
			kind: "deck",
			in: "yard",
			owner: null,
			about: "A hulk in the scrapyard, half stripped."
		},
		tankfarm: {
			name: "Tank Farm",
			kind: "deck",
			in: "depot",
			owner: null,
			about: "The tank deck of a fuel depot."
		},
		rockmine: {
			name: "Rock Mine",
			kind: "deck",
			in: "belt",
			owner: null,
			about: "A mine cut into a rock of the belt."
		},
		dustworks: {
			name: "Dustworks",
			kind: "deck",
			in: "dust",
			owner: null,
			about: "A mining camp on Dust."
		},
		icestation: {
			name: "Ice Station",
			kind: "deck",
			in: "frost",
			owner: null,
			about: "A station on Frost."
		},
		breakwater: {
			name: "Breakwater",
			kind: "deck",
			in: "tide",
			owner: null,
			about: "A landing camp on an island of Tide, behind its sea wall."
		},
		foundry: {
			name: "Foundry",
			kind: "deck",
			in: "cinder",
			owner: null,
			about: "A foundry on Cinder, cast beside a river of fire."
		},
		greenwater: {
			name: "Greenwater",
			kind: "deck",
			in: "verdance",
			owner: null,
			about: "A water works in the fens of Verdance."
		},
		kestrel: {
			name: "HSC-07 Kestrel",
			kind: "ship",
			in: null,
			system: "ochre",
			over: "dust",
			owner: null,
			about: "A drop carrier, at home over Dust, her walkers in the hangar. She sails to wherever the drop is."
		}
	};
	/** The kinds of world there are, as the planet kit draws them from the ground and from space. */
	var WORLD_TYPES = [
		"temperate",
		"gas_giant",
		"rocky",
		"water",
		"desert",
		"ice",
		"jungle",
		"toxic",
		"volcanic",
		"swamp",
		"tundra",
		"savanna",
		"ash"
	];
	/** What can be in a world's air: what falls, blows, or drifts. */
	var AIRS = [
		"none",
		"rain",
		"snow",
		"sand",
		"toxic_rain",
		"dust",
		"embers",
		"spores"
	];
	/**
	* How far along the people of a place are, 1 to 3: what their things are made of and what they run on. It is not
	* how many of them there are (that is SETTLEMENTS): a frontier settlement and a frontier city are both built of what was
	* to hand, and a high village is small and new.
	*/
	var TECHS = {
		1: {
			id: "frontier",
			name: "Frontier",
			about: "Built of what was to hand: brick, timber and sheet, lanterns, wheels on dirt."
		},
		2: {
			id: "settled",
			name: "Settled",
			about: "A working town: concrete and steel, street lamps, satellites overhead, ground cars that hover."
		},
		3: {
			id: "high",
			name: "High",
			about: "Glass and light: lit towers, flying traffic, signs that never go dark."
		}
	};
	/** Every trade a town can have a house for, in the order they are counted. */
	var TRADES = [
		"market",
		"repair",
		"cantina",
		"clonelab",
		"spaceport",
		"arena",
		"bountyboard",
		"hairsalon",
		"accessories",
		"casino",
		"droneparlour",
		"recruiting",
		"school"
	];
	/**
	* How big a place people live in is, smallest first: seven sizes, each with its number (size, 1 to 7), what it
	* looks like from the ground, and the trades found there (a bigger place has all the trades of a smaller one). A
	* kit that draws a town draws it to this scale; a game that lets you walk into a shop finds only these shops; a
	* game where a town grows (Tidewar, Landfall) grows it up these steps, by these names.
	*/
	var SETTLEMENTS = {
		settlement: {
			size: 1,
			name: "Settlement",
			about: "A few huts and a landing mark. Open sky all round.",
			trades: /* @__PURE__ */ TRADES.slice(0, 3)
		},
		village: {
			size: 2,
			name: "Village",
			about: "One street of low houses and a mast or two.",
			trades: /* @__PURE__ */ TRADES.slice(0, 5)
		},
		town: {
			size: 3,
			name: "Town",
			about: "A few streets, some of it three floors high.",
			trades: /* @__PURE__ */ TRADES.slice(0, 7)
		},
		city: {
			size: 4,
			name: "City",
			about: "Blocks behind the shops and a cluster of towers.",
			trades: /* @__PURE__ */ TRADES.slice(0, 13)
		},
		metropolis: {
			size: 5,
			name: "Metropolis",
			about: "Towers in every direction, taller than the view from the street.",
			trades: /* @__PURE__ */ TRADES.slice(0, 13)
		},
		megacity: {
			size: 6,
			name: "Megacity",
			about: "Towers on towers, joined by bridges; the sky is a strip between them.",
			trades: /* @__PURE__ */ TRADES.slice(0, 13)
		},
		hive: {
			size: 7,
			name: "Hive",
			about: "One building from horizon to horizon. Nobody alive has seen its ground.",
			trades: /* @__PURE__ */ TRADES.slice(0, 13)
		}
	};
	/**
	* How much grows and lives wild on a world, least first: five steps, each with its number (level, 0 to 4). It is
	* apart from who has settled there: a hive can stand on a barren rock, and a teeming world can have nobody on it.
	*/
	var WILDLIFE = {
		barren: {
			level: 0,
			name: "Barren",
			about: "Nothing grows and nothing flies. Rock, ice or ash."
		},
		sparse: {
			level: 1,
			name: "Sparse",
			about: "A plant here and there, and a bird now and then."
		},
		patchy: {
			level: 2,
			name: "Patchy",
			about: "Stands of growth with open ground between, and birds over them."
		},
		lush: {
			level: 3,
			name: "Lush",
			about: "Green most of the way across; flocks, and things in the air at dusk."
		},
		teeming: {
			level: 4,
			name: "Teeming",
			about: "Overgrown. Something moves wherever you look."
		}
	};
	/**
	* What each planet of the atlas is, the same in every kit and game that goes there. type: a WORLD_TYPES word, the
	* ground and the sky. air: an AIRS word, what is in the air there most days. hour: the hour of its day it is known
	* by (0 to 24). set: the id of its tile set, where a game lays the ground out in tiles (a deck's "ground:").
	* tech: a TECHS number, how far along its people are. settlement: a SETTLEMENTS id, how big the place you land at is.
	* wildlife: a WILDLIFE id, how much grows and lives wild there.
	* Every planet in PLACES has an entry, and nothing else does.
	*/
	var WORLDS = {
		dust: {
			type: "desert",
			air: "dust",
			hour: 15,
			set: "dust",
			tech: 1,
			settlement: "settlement",
			wildlife: "sparse"
		},
		frost: {
			type: "ice",
			air: "snow",
			hour: 18.6,
			set: "frost",
			tech: 2,
			settlement: "village",
			wildlife: "barren"
		},
		tide: {
			type: "water",
			air: "rain",
			hour: 11,
			set: "tide",
			tech: 2,
			settlement: "town",
			wildlife: "patchy"
		},
		cinder: {
			type: "volcanic",
			air: "embers",
			hour: 19.5,
			set: "cinder",
			tech: 2,
			settlement: "town",
			wildlife: "barren"
		},
		verdance: {
			type: "jungle",
			air: "spores",
			hour: 9,
			set: "verdance",
			tech: 2,
			settlement: "village",
			wildlife: "teeming"
		}
	};
	/** What a planet is: { id, name, about, system, owner, type, air, hour, set, decks }; null when the atlas has no such planet. */
	function worldOf(key) {
		const id = String(key || "").toLowerCase();
		if (!Object.prototype.hasOwnProperty.call(WORLDS, id)) return null;
		const p = PLACES[id];
		return {
			id,
			name: p.name,
			about: p.about,
			system: p.system || null,
			owner: p.owner,
			...WORLDS[id],
			decks: Object.keys(PLACES).filter((d) => PLACES[d].kind === "deck" && PLACES[d].in === id)
		};
	}
	/** A name in capitals, as a game with a capitals-only font prints it. */
	var upper = (name) => String(name).toUpperCase();
	/** The faction id for any id or alias ("merc" gives "independent"); null when there is no such faction. */
	function factionId(key) {
		const k = String(key || "").toLowerCase();
		return Object.prototype.hasOwnProperty.call(FACTIONS, k) ? k : Object.prototype.hasOwnProperty.call(FACTION_ALIAS, k) ? FACTION_ALIAS[k] : null;
	}
	/** A faction by any id or alias, with its id: { id, name, short, colour, ... }; null when there is none. */
	function factionOf(key) {
		const id = factionId(key);
		return id ? {
			id,
			...FACTIONS[id]
		} : null;
	}
	/**
	* A ship by any of her names: a type id ("corvette"), a cockpit id ("cockpit4"), her hull id ("silvrado") or her
	* designation ("FF-37"). Returns { id, kind: "type" | "cockpit", ...her record }; null when there is no such ship.
	*/
	function shipOf(key) {
		const low = String(key || "").toLowerCase();
		if (Object.prototype.hasOwnProperty.call(SHIP_TYPES, low)) return {
			id: low,
			kind: "type",
			...SHIP_TYPES[low]
		};
		for (const id of Object.keys(COCKPITS)) {
			const c = COCKPITS[id];
			if (id === low || c.hull && c.hull === low || c.name.toLowerCase() === low) return {
				id,
				kind: "cockpit",
				...c
			};
		}
		return null;
	}
	/** The ids of the places of a kind, in atlas order. */
	var placesOf = (kind) => Object.keys(PLACES).filter((id) => PLACES[id].kind === kind);
	/** The ids of the decks that stand in a place (straight in it, not deeper). */
	var decksIn = (place) => Object.keys(PLACES).filter((id) => PLACES[id].kind === "deck" && PLACES[id].in === place);
	/** Where a place is: its own id, then what it stands in, outward. whereIs("hangar") is ["hangar", "freeport", "lane"]. */
	function whereIs(place) {
		const out = [];
		const has = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(PLACES, id);
		for (let id = place; has(id) && !out.includes(id); id = PLACES[id].in) out.push(id);
		return out;
	}
	/** The region of space a place is in (itself when it is one); null for a place on a planet or with none. */
	function regionOf(place) {
		return whereIs(place).find((p) => PLACES[p].kind === "region") || null;
	}
	var own$2 = (o, id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(o, id);
	/** The star system a place is in: its own, or that of what it stands in; null when it is in none (open space). */
	function systemOf(place) {
		const id = whereIs(place).find((p) => PLACES[p].system);
		return id ? PLACES[id].system : null;
	}
	/** The universe of a system, a galaxy or a place; null when there is none. */
	function universeOf(key) {
		const sys = own$2(SYSTEMS, key) ? key : own$2(GALAXIES, key) ? null : systemOf(key);
		const gal = sys ? SYSTEMS[sys].galaxy : own$2(GALAXIES, key) ? key : null;
		return gal ? GALAXIES[gal].universe : null;
	}
	/**
	* What rolls on a street or flies low over it, smallest first. len: metres. ground: it keeps to the road. drive: what
	* it rides on at each tech level (TECHS). ship: the ship it is, by any name shipOf knows, when it is one. paint:
	* "civil" (any colour its owner liked) or "side" (its owner's faction paint). The ship kit draws every one of these;
	* the planet kit puts them in its streets and skies.
	*/
	var VEHICLES = {
		buggy: {
			name: "Buggy",
			len: 2.9,
			ground: true,
			drive: {
				1: "wheels",
				2: "hover",
				3: "hover"
			},
			ship: null,
			paint: "civil"
		},
		groundcar: {
			name: "Ground Car",
			len: 3.6,
			ground: true,
			drive: {
				1: "wheels",
				2: "hover",
				3: "hover"
			},
			ship: null,
			paint: "civil"
		},
		van: {
			name: "Van",
			len: 4.4,
			ground: true,
			drive: {
				1: "wheels",
				2: "hover",
				3: "hover"
			},
			ship: null,
			paint: "civil"
		},
		hardtop: {
			name: "Hardtop Cruiser",
			len: 5.4,
			ground: false,
			drive: {
				1: "jets",
				2: "jets",
				3: "jets"
			},
			ship: "car",
			paint: "civil"
		},
		shuttle: {
			name: "Shuttle",
			len: 8,
			ground: false,
			drive: {
				1: "jets",
				2: "jets",
				3: "jets"
			},
			ship: "shuttle",
			paint: "side"
		},
		courier: {
			name: "Courier",
			len: 10,
			ground: false,
			drive: {
				1: "jets",
				2: "jets",
				3: "jets"
			},
			ship: "courier",
			paint: "side"
		},
		hauler: {
			name: "Hauler",
			len: 20,
			ground: false,
			drive: {
				1: "jets",
				2: "jets",
				3: "jets"
			},
			ship: "hauler",
			paint: "side"
		}
	};
	/**
	* The rooms of a big ship or a building: more kinds than the seven a small ship is cut into (ROOMS, which stay as
	* they are). as: the small-ship room it counts as when a kit has only those seven. crewed: it needs air to work.
	*/
	var BIG_ROOMS = {
		bridge: {
			name: "Bridge",
			as: "bridge",
			crewed: true
		},
		warroom: {
			name: "War Room",
			as: "bridge",
			crewed: true
		},
		engineering: {
			name: "Engineering",
			as: "reactor",
			crewed: true
		},
		hangar: {
			name: "Hangar Deck",
			as: "cargo",
			crewed: true
		},
		airlock: {
			name: "Airlock",
			as: "cargo",
			crewed: false
		},
		ready: {
			name: "Ready Room",
			as: "crew",
			crewed: true
		},
		quarters: {
			name: "Quarters",
			as: "crew",
			crewed: true
		},
		berths: {
			name: "Crew Quarters",
			as: "crew",
			crewed: true
		},
		heads: {
			name: "Heads and Showers",
			as: "crew",
			crewed: true
		},
		mess: {
			name: "Mess Hall",
			as: "crew",
			crewed: true
		},
		medbay: {
			name: "Medbay",
			as: "crew",
			crewed: true
		},
		lounge: {
			name: "Observation Lounge",
			as: "crew",
			crewed: true
		},
		sim: {
			name: "Sim Room",
			as: "crew",
			crewed: true
		},
		market: {
			name: "Market",
			as: "cargo",
			crewed: true
		},
		cargo: {
			name: "Cargo Hold",
			as: "cargo",
			crewed: false
		},
		workshop: {
			name: "Workshop",
			as: "cargo",
			crewed: true
		},
		range: {
			name: "Firing Range",
			as: "weapons",
			crewed: true
		},
		magazine: {
			name: "Magazine",
			as: "weapons",
			crewed: false
		},
		corridor: {
			name: "Corridor",
			as: "crew",
			crewed: true
		},
		lift: {
			name: "Lift",
			as: "crew",
			crewed: true
		},
		empty: {
			name: "Empty Room",
			as: "cargo",
			crewed: false
		}
	};
	/**
	* The capital ships: too big for a type, each her own. name: her designation. len: metres. hull: her hull's id in
	* the ship kit. decks: her decks by number, top first (0 is the bridge, up the island). rooms: [id, a BIG_ROOMS kind,
	* deck] for each. lifts: each lift and the decks it stops at. mounts: [id, class, a gun kind of the ship kit]. game:
	* the game you walk her in. maker: null until the lore says whose she is.
	*/
	var CAPITALS = { kestrel: {
		name: "HSC-07",
		type: "Drop Carrier",
		hull: "kestrel",
		len: 275,
		maker: null,
		role: "war",
		game: "hardstep",
		drives: 4,
		airlocks: 3,
		decks: {
			0: "Bridge",
			1: "Crew Deck",
			2: "Hangar Deck",
			3: "Supply Deck"
		},
		rooms: [
			[
				"bridge",
				"bridge",
				0
			],
			[
				"war",
				"warroom",
				1
			],
			[
				"corridor",
				"corridor",
				1
			],
			[
				"quarters",
				"quarters",
				1
			],
			[
				"berths",
				"berths",
				1
			],
			[
				"heads",
				"heads",
				1
			],
			[
				"mess",
				"mess",
				1
			],
			[
				"sim",
				"sim",
				1
			],
			[
				"medbay",
				"medbay",
				1
			],
			[
				"lounge",
				"lounge",
				1
			],
			[
				"empty-1a",
				"empty",
				1
			],
			[
				"hangar",
				"hangar",
				2
			],
			[
				"ready",
				"ready",
				2
			],
			[
				"passage",
				"corridor",
				2
			],
			[
				"engineering",
				"engineering",
				2
			],
			[
				"airlock-1",
				"airlock",
				2
			],
			[
				"airlock-2",
				"airlock",
				2
			],
			[
				"airlock-3",
				"airlock",
				2
			],
			[
				"market",
				"market",
				3
			],
			[
				"cargo",
				"cargo",
				3
			],
			[
				"range",
				"range",
				3
			],
			[
				"spine3",
				"corridor",
				3
			],
			[
				"workshop",
				"workshop",
				3
			],
			[
				"magazine",
				"magazine",
				3
			],
			[
				"empty-3a",
				"empty",
				3
			]
		],
		lifts: {
			fore1: [
				1,
				2,
				3
			],
			fore2: [1, 3],
			freight: [3, 2],
			island: [1, 0],
			aft: [
				1,
				2,
				3
			]
		},
		mounts: [
			[
				"mount-a",
				"main",
				"cannon"
			],
			[
				"mount-b",
				"main",
				"cannon"
			],
			[
				"mount-x",
				"main",
				"cannon"
			],
			[
				"mount-aa1",
				"aa",
				"cannon"
			],
			[
				"mount-aa2",
				"aa",
				"cannon"
			],
			[
				"mount-aa3",
				"aa",
				"cannon"
			],
			[
				"mount-aa4",
				"aa",
				"cannon"
			],
			[
				"cells",
				"cells",
				"missile"
			]
		],
		fixtures: {
			sim: ["pod"],
			lounge: ["tv"],
			mess: ["tv"],
			quarters: ["mirror"]
		},
		about: "A drop carrier: walkers in her hangar, three airlocks in her bow face, an island to starboard."
	} };
	/**
	* The things in a room that you walk up to and use. opens: the small game it opens (null: it only plays or shows).
	* common: it may stand in any building or ship. A thing that is not common stands only where BUILDINGS or a ship's
	* own fixtures put it: not everything is everywhere.
	*/
	var FIXTURES = {
		tv: {
			name: "TV",
			opens: "snn",
			common: true
		},
		counter: {
			name: "Counter",
			opens: null,
			common: true
		},
		mirror: {
			name: "Mirror",
			opens: "looks",
			common: false
		},
		clonetank: {
			name: "Clone Tank",
			opens: "body",
			common: false
		},
		barberchair: {
			name: "Barber's Chair",
			opens: "hair",
			common: false
		},
		rack: {
			name: "Clothes Rack",
			opens: "clothes",
			common: false
		},
		desk: {
			name: "Recruiting Desk",
			opens: "sides",
			common: false
		},
		trainer: {
			name: "Training Rig",
			opens: "skills",
			common: false
		},
		trophies: {
			name: "Trophy Wall",
			opens: "trophies",
			common: false
		},
		pod: {
			name: "Drone Pod",
			opens: "scrapship",
			common: false
		},
		dronebay: {
			name: "Drone Bay",
			opens: "hangar",
			common: false
		},
		board: {
			name: "Bounty Board",
			opens: null,
			common: false
		},
		stall: {
			name: "Stall",
			opens: null,
			common: false
		}
	};
	/**
	* A house for each trade (TRADES): what it is called, the things inside it (FIXTURES, beside the common ones), the
	* deck that is its inside where one is built (a PLACES deck id), and whether its door opens yet. A building that is
	* not open is drawn shut and has no inside: it opens when its level is built.
	*/
	var BUILDINGS = {
		market: {
			name: "Market",
			fixtures: ["stall"],
			deck: null,
			open: false
		},
		repair: {
			name: "Repair Shop",
			fixtures: [],
			deck: null,
			open: false
		},
		cantina: {
			name: "Cantina",
			fixtures: ["trophies"],
			deck: "cantina",
			open: true
		},
		clonelab: {
			name: "Clone Lab",
			fixtures: ["clonetank", "mirror"],
			deck: null,
			open: false
		},
		spaceport: {
			name: "Spaceport",
			fixtures: [],
			deck: "hangar",
			open: true
		},
		arena: {
			name: "Arena",
			fixtures: [],
			deck: null,
			open: false
		},
		bountyboard: {
			name: "Bounty Office",
			fixtures: ["board"],
			deck: null,
			open: false
		},
		hairsalon: {
			name: "Hair Salon",
			fixtures: ["barberchair", "mirror"],
			deck: null,
			open: false
		},
		accessories: {
			name: "Clothes Shop",
			fixtures: ["rack", "mirror"],
			deck: null,
			open: false
		},
		casino: {
			name: "Casino",
			fixtures: [],
			deck: null,
			open: false
		},
		droneparlour: {
			name: "Drone Parlour",
			fixtures: ["pod", "dronebay"],
			deck: null,
			open: false
		},
		recruiting: {
			name: "Recruiting Office",
			fixtures: ["desk"],
			deck: null,
			open: false
		},
		school: {
			name: "Training School",
			fixtures: ["trainer"],
			deck: null,
			open: false
		}
	};
	/** The ships that stand on a deck, by the deck's id (the Hangar Bay parks every one, a few each round). Not in PLACES, so a page that wants only the atlas does not carry the fleet. */
	var PARKED = {
		hangar: SHIP_IDS,
		shipbreakers: ["courier"]
	};
	/**
	* A game's own maps, by "game/map": the place in the atlas each one is. hour: the time of day it is fought at, when
	* the map fixes one. sure: false while the pairing is a guess the owner has not judged. at: the spot on that world
	* the map is, as the last word of its address (mapAddress): a map is its own spot, named for itself and not for a
	* town, and two maps on one world are two spots. A drop onto a map stays shut until it is sure and has a spot.
	*/
	var MAPS = {
		"hardstep/dust": {
			game: "hardstep",
			place: "dust",
			at: "hardstep-dust",
			sure: true
		},
		"hardstep/frost": {
			game: "hardstep",
			place: "frost",
			at: "hardstep-frost",
			sure: true
		},
		"hardstep/night": {
			game: "hardstep",
			place: "dust",
			at: "hardstep-night",
			hour: 23,
			sure: true
		}
	};
	/** The seed of the universe: every seedOf starts from it. It never changes. */
	var SEED = 19792;
	/**
	* The address of a thing: its system, the places it stands in from the outside in, then the thing itself, joined
	* by "/". addressOf("hangar") is "lantern/lane/freeport/hangar"; addressOf("dust", "cantina") is "ochre/dust/cantina";
	* addressOf("dust", "cantina", 2) is the second cantina there. Open space has the system "deep". null when there is
	* no such place.
	*/
	function addressOf(place, thing, n) {
		const way = whereIs(place);
		if (!way.length) return null;
		const parts = [systemOf(place) || "deep", ...way.reverse()];
		if (thing != null && thing !== "") parts.push(String(thing) + (n > 1 ? "." + Math.floor(n) : ""));
		return parts.join("/");
	}
	/**
	* An address read back: { address, system, places (outside in), place (the innermost), thing, n }; null when it
	* names no place of the atlas. A thing is whatever follows the last place: a trade, a vehicle, a ship, a fixture.
	*/
	function parseAddress(address) {
		const parts = String(address || "").split("/").filter(Boolean);
		if (parts.length < 2) return null;
		const system = parts[0], places = [];
		let i = 1;
		while (i < parts.length && own$2(PLACES, parts[i]) && (places.length ? PLACES[parts[i]].in === places[places.length - 1] : true)) places.push(parts[i++]);
		if (!places.length || i < parts.length - 1) return null;
		const place = places[places.length - 1];
		if ((systemOf(place) || "deep") !== system || whereIs(place).reverse().join("/") !== places.join("/")) return null;
		let thing = null, n = 1;
		if (i < parts.length) {
			const m = /^(.*?)(?:\.(\d+))?$/.exec(parts[i]);
			thing = m[1];
			n = m[2] ? +m[2] : 1;
		}
		return {
			address: parts.join("/"),
			system,
			places,
			place,
			thing,
			n
		};
	}
	/**
	* The seed of an address: a whole number from 0 to 2^32 - 1, the same on every machine and in every game, for as
	* long as the address is spelled the same. salt: a second number for a second roll at the same address.
	*/
	function seedOf(address, salt = 0) {
		let h = (-2128818027 ^ Math.imul(salt | 0, 2654435761)) >>> 0;
		const s = String(address);
		for (let i = 0; i < s.length; i++) {
			h ^= s.charCodeAt(i);
			h = Math.imul(h, 16777619) >>> 0;
		}
		h ^= h >>> 15;
		h = Math.imul(h, 739982445) >>> 0;
		h ^= h >>> 12;
		h = Math.imul(h, 695872825) >>> 0;
		h ^= h >>> 15;
		return h >>> 0;
	}
	/**
	* Everything the list knows at an address: { address, seed, system, place (its id), placeRec, world (the planet's
	* settings, when it is on one), kind, thing, rec }. kind is "place" with no thing (rec: her CAPITALS record when the
	* place is a big ship), else "room" (a room aboard a big ship, by its id), "map" (a game's map at its spot: rec is
	* its MAPS row with its id), "building" (a trade), "vehicle", "ship", "capital" (a big ship named at a world: where
	* she stands when she has sailed there), "fixture" or "thing" (the list has no record of it: it still has its seed).
	*/
	function entryOf(address) {
		const a = parseAddress(address);
		if (!a) return null;
		const planet = a.places.find((p) => PLACES[p].kind === "planet");
		const out = {
			address: a.address,
			seed: seedOf(a.address),
			system: a.system,
			place: a.place,
			placeRec: PLACES[a.place],
			world: planet && own$2(WORLDS, planet) ? {
				id: planet,
				...WORLDS[planet]
			} : null,
			kind: "place",
			thing: a.thing,
			n: a.n,
			rec: null
		};
		const cap = own$2(CAPITALS, a.place) ? CAPITALS[a.place] : null;
		if (a.thing == null) {
			if (cap) out.rec = cap;
			return out;
		}
		const t = a.thing, room = cap && cap.rooms.find((r) => r[0] === t);
		if (room) {
			out.kind = "room";
			out.rec = {
				id: room[0],
				kind: room[1],
				deck: room[2],
				...BIG_ROOMS[room[1]]
			};
		} else if (Object.keys(MAPS).some((id) => MAPS[id].place === a.place && MAPS[id].at === t)) {
			const id = Object.keys(MAPS).find((k) => MAPS[k].place === a.place && MAPS[k].at === t);
			out.kind = "map";
			out.rec = {
				id,
				...MAPS[id]
			};
		} else if (own$2(BUILDINGS, t)) {
			out.kind = "building";
			out.rec = BUILDINGS[t];
		} else if (own$2(VEHICLES, t)) {
			out.kind = "vehicle";
			out.rec = VEHICLES[t];
		} else if (own$2(CAPITALS, t)) {
			out.kind = "capital";
			out.rec = CAPITALS[t];
		} else if (own$2(FIXTURES, t)) {
			out.kind = "fixture";
			out.rec = FIXTURES[t];
		} else if (shipOf(t)) {
			out.kind = "ship";
			out.rec = shipOf(t);
		} else out.kind = "thing";
		return out;
	}
	/** The kinds of model there are: what a kit hands a game so the game can draw the same thing its own way. */
	var MODEL_KINDS = [
		"ship",
		"building",
		"place"
	];
	/**
	* The ways a place is shown, and the game that shows it. street: the walk along a town's street (land, step out, walk
	* to the doors); the planet kit draws it and it is part of Canopy Down (the owner, 2026-12-23). space: flying, over a place. deck: a deck from above. aboard: inside a big ship. ground: a map on a
	* world, fought on foot or in a walker.
	*/
	var VIEWS = {
		street: "canopy-down",
		space: "canopy-down",
		deck: "deckfire",
		aboard: "hardstep",
		ground: "hardstep"
	};
	/**
	* The kinds of door, each with the view it is found in and the view it leads to. The way back is the same door the
	* other way round.
	*/
	var DOOR_KINDS = {
		enter: {
			name: "Enter",
			views: ["street", "deck"],
			about: "A building's door on the street, into the deck that is its inside."
		},
		board: {
			name: "Board",
			views: ["deck", "space"],
			about: "A ship parked in a spaceport, out into the space over the place."
		},
		dock: {
			name: "Dock",
			views: ["space", "aboard"],
			about: "Alongside a big ship, where she stands today, in through her airlock."
		},
		drop: {
			name: "Drop",
			views: ["aboard", "ground"],
			about: "From a carrier's hangar, down onto a map of the world she stands over."
		}
	};
	/** The kinds of place a big ship can stand at: over a world, or alongside a station. Not a region of space, not a deck, not a building. */
	var BERTH_KINDS = ["planet", "station"];
	/**
	* The places a big ship can stand at, her home first: the planet she is at home over (PLACES over), then every
	* world and every station of her own universe (BERTH_KINDS), in atlas order. She can travel anywhere: a world needs
	* no map of her game for her to stand over it (there is then a dock and no drop). [] for what is no big ship with a
	* place. stationsOf("kestrel") is ["dust", "freeport", "frost", "tide", "cinder", "verdance"].
	*/
	function stationsOf(capital) {
		if (!own$2(CAPITALS, capital) || !own$2(PLACES, capital)) return [];
		const home = PLACES[capital].over || null, uni = universeOf(capital);
		return [...home ? [home] : [], ...Object.keys(PLACES).filter((id) => id !== home && BERTH_KINDS.includes(PLACES[id].kind) && universeOf(id) === uni)];
	}
	function missionAt(capital, address) {
		const e = entryOf(address);
		if (!e) return null;
		if (e.kind === "map") return { map: e.rec.id };
		if (e.place === capital) return e.thing == null ? {} : null;
		const all = stationsOf(capital), world = parseAddress(address).places.find((p) => all.includes(p));
		return world ? { world } : null;
	}
	/**
	* Where a big ship stands for a mission. She sails: there is one of her, and the mission says which of her stations
	* she is at. mission: a map's id ("hardstep/frost"), a world's or a station's id ("tide", "freeport"), an address
	* ("milenine/frost", "lantern/lane/freeport/hangar", a map's own, her berth, or her own for home), or { map },
	* { world } or { address }; nothing at all means she is at home. An answer of whereOn is a mission too: it gives the
	* station she is at that day, and null while she is on passage. Nothing here reads a clock or rolls a die: the same
	* mission gives the same answer in every game (whereOn says where she is on a day when there is no mission). Returns
	* { capital, world, system, home (she is at her home station), berth, map }, or null when she does not go there (no
	* such ship, a place that is no world or station, a map of another game or one the list is not sure of). world: the
	* id of the world or the station. berth: her address in the space there, where a pilot docks: her own address at
	* home ("ochre/kestrel"), and the address of the ship named at the place when she has sailed
	* ("milenine/frost/kestrel", "lantern/lane/freeport/kestrel"). Inside she is always her own address, so her rooms
	* and their seeds do not change when she moves. map: the mission's map, or null.
	*/
	function stationOf(capital, mission) {
		const all = stationsOf(capital);
		if (!all.length) return null;
		if (mission && typeof mission === "object" && mission.world === null && mission.to != null) return null;
		let m = mission && typeof mission === "object" ? mission : own$2(MAPS, mission) ? { map: mission } : mission == null || mission === "" ? {} : typeof mission === "string" && mission.includes("/") ? { address: mission } : { world: mission };
		if (m.address != null) {
			const at = missionAt(capital, m.address);
			if (!at || m.map != null && m.map !== at.map || m.world != null && at.world != null && m.world !== at.world) return null;
			m = {
				...m,
				...at
			};
		}
		let world = all[0], map = null;
		if (m.map != null) {
			if (!own$2(MAPS, m.map) || MAPS[m.map].game !== CAPITALS[capital].game || !MAPS[m.map].sure) return null;
			map = m.map;
			world = MAPS[map].place;
			if (m.world != null && m.world !== world) return null;
		} else if (m.world != null) world = m.world;
		if (!all.includes(world)) return null;
		const home = world === all[0];
		return {
			capital,
			world,
			system: systemOf(world),
			home,
			berth: home ? addressOf(capital) : addressOf(world, capital),
			map
		};
	}
	/**
	* The first day of the list's calendar, as milliseconds since 1970 (the first of January 2026, 00:00 UTC), and the
	* length of a day. The list reads no clock: a caller hands dayAt its own clock's milliseconds and gets the day number
	* that whereOn and itineraryOf take, a real number (the part after the point is how far through the day it is).
	*/
	var EPOCH_MS = 17672256e5;
	var DAY_MS = 864e5;
	/** The seed of a door's film: the same for the door and its way back (the film runs backwards), whatever is on the far side today. */
	var doorSeed = (kind, from, far) => seedOf(kind + ":" + from + ">" + far);
	function buildDoors() {
		const out = [];
		const pair = (kind, from, to, more, why) => {
			const [near, far] = DOOR_KINDS[kind].views, seed = doorSeed(kind, from, more.map || to), shut = why ? {
				open: false,
				why
			} : { open: true };
			out.push({
				kind,
				back: false,
				from,
				to,
				views: [near, far],
				game: VIEWS[far],
				seed,
				...more,
				...shut
			});
			out.push({
				kind,
				back: true,
				from: to,
				to: from,
				views: [far, near],
				game: VIEWS[near],
				seed,
				...more,
				...shut
			});
		};
		const flown = (place) => whereIs(place).find((p) => PLACES[p].kind !== "deck");
		const open = Object.keys(BUILDINGS).filter((t) => BUILDINGS[t].open && BUILDINGS[t].deck);
		for (const w of Object.keys(WORLDS)) for (const t of SETTLEMENTS[WORLDS[w].settlement].trades) if (open.includes(t)) pair("enter", addressOf(w, t), addressOf(w, t), { deck: BUILDINGS[t].deck });
		for (const t of open) {
			const deck = BUILDINGS[t].deck;
			if (!own$2(PARKED, deck) || !PARKED[deck].length) continue;
			for (const w of Object.keys(WORLDS)) if (SETTLEMENTS[WORLDS[w].settlement].trades.includes(t)) pair("board", addressOf(w, t), addressOf(w), { deck });
			pair("board", addressOf(deck), addressOf(flown(deck)), { deck });
		}
		for (const c of Object.keys(CAPITALS)) {
			if (!own$2(PLACES, c)) continue;
			const her = addressOf(c);
			for (const w of stationsOf(c)) pair("dock", stationOf(c, { world: w }).berth, her, {
				capital: c,
				over: w
			});
			for (const id of Object.keys(MAPS)) {
				const m = MAPS[id];
				if (m.game !== CAPITALS[c].game) continue;
				const world = m.sure ? PLACES[m.place].name : null;
				pair("drop", her, world ? addressOf(m.place, m.at) : null, {
					capital: c,
					map: id,
					...world ? { over: m.place } : {}
				}, world && m.at ? null : world ? "The list puts this map on " + world + " and does not say where on " + world + " the drop lands." : "Which world this map is on is not settled.");
			}
		}
		return out;
	}
	/** Everything in one object, for a caller that wants to walk it. */
	var UNIVERSE = {
		VERSION: 18,
		UNIVERSES,
		GALAXIES,
		SYSTEMS,
		LINKS: LINKS$1,
		WORMHOLES,
		FACTIONS,
		FACTION_ALIAS,
		LIVERIES,
		ROLES,
		GLASS: GLASS$1,
		DOORS,
		FAMILIES,
		TRIMS: TRIMS$1,
		ROOMS,
		COCKPITS,
		COCKPIT_PAINT,
		SHIP_COCKPITS,
		SHIP_TYPES,
		SHIP_IDS,
		SHIP_PAINT,
		TYPE_COCKPITS,
		CABIN_STEEL,
		CABIN_FACE,
		PLACE_KINDS,
		PLACES,
		WORLD_TYPES,
		AIRS,
		TECHS,
		TRADES,
		SETTLEMENTS,
		WILDLIFE,
		WORLDS,
		VEHICLES,
		BIG_ROOMS,
		CAPITALS,
		FIXTURES,
		BUILDINGS,
		PARKED,
		MAPS,
		SEED,
		MODEL_KINDS,
		VIEWS,
		DOOR_KINDS,
		BERTH_KINDS,
		EPOCH_MS,
		DAY_MS,
		DOORWAYS: /* @__PURE__ */ buildDoors(),
		PILOT_FIELDS: [
			"name",
			"face",
			"side",
			"record",
			"scrap"
		]
	};
	// src/portrait/layers/scenesUniverse.ts
	var S$2 = 64;
	var rgb = (c) => [
		parseInt(c.slice(1, 3), 16),
		parseInt(c.slice(3, 5), 16),
		parseInt(c.slice(5, 7), 16)
	];
	/** A colour between two, t from 0 (a) to 1 (b). */
	function mix(a, b, t) {
		const p = rgb(a), q = rgb(b);
		return hex(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t);
	}
	/** A colour along a ramp of colours, t from 0 to 1. */
	function along(ramp, t) {
		const f = Math.max(0, Math.min(.9999, t)) * (ramp.length - 1), i = Math.floor(f);
		return mix(ramp[i], ramp[i + 1], f - i);
	}
	/** The 4x4 ordered dither threshold of a pixel, 0 to 1. */
	var BAYER = [
		0,
		8,
		2,
		10,
		12,
		4,
		14,
		6,
		3,
		11,
		1,
		9,
		15,
		7,
		13,
		5
	];
	var bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
	/** Soft noise, 0 to 1: hash2 at the corners of cells `size` pixels wide, eased between them. */
	function cloud(x, y, size, seed) {
		const fx = x / size, fy = y / size, ix = Math.floor(fx), iy = Math.floor(fy);
		const tx = (fx - ix) * (fx - ix) * (3 - 2 * (fx - ix)), ty = (fy - iy) * (fy - iy) * (3 - 2 * (fy - iy));
		const top = hash2(ix, iy, seed) * (1 - tx) + hash2(ix + 1, iy, seed) * tx, low = hash2(ix, iy + 1, seed) * (1 - tx) + hash2(ix + 1, iy + 1, seed) * tx;
		return top * (1 - ty) + low * ty;
	}
	/** The cabin, frame and steel ramps and the dial face of a cockpit, from the shared list (as cockpit-gen paints her). */
	var paintOf = (id) => {
		const p = COCKPIT_PAINT[id];
		return {
			hull: p.hull,
			frame: p.frame,
			steel: p.steel,
			face: p.face
		};
	};
	var TRIMS = {
		cockpit1: {
			...paintOf("cockpit1"),
			ink: COCKPITS.cockpit1.ink,
			bolt: "#47221a"
		},
		cockpit6: {
			...paintOf("cockpit6"),
			ink: COCKPITS.cockpit6.ink,
			bolt: "#1e2638"
		},
		cockpit4: {
			...paintOf("cockpit4"),
			ink: COCKPITS.cockpit4.ink,
			bolt: "#2a201c"
		},
		cockpit5: {
			...paintOf("cockpit5"),
			ink: COCKPITS.cockpit5.ink,
			bolt: "#d4ac48"
		}
	};
	/** The row the console's sill starts at: glass above, instruments on and below it. */
	var SILL = 38;
	/** Space seen through the glass: stars over a violet drift. */
	function space(buf, seed) {
		fill(buf, "#07081a");
		for (let y = 0; y < SILL; y++) for (let x = 0; x < S$2; x++) {
			const n = cloud(x, y, 17, seed + 5) * .65 + cloud(x, y, 6, seed + 11) * .35;
			if (n < .42) continue;
			const t = Math.min(1, (n - .42) / .4);
			buf.setPixel(x, y, hex(70 + t * 110, 28 + t * 50, 104 + t * 70), t * .62);
		}
		stars(buf, seed + 2, 44, 195);
	}
	/** A rounded box test: inside the box x0..x1, y0..y1 with its corners cut by r. */
	function box(x, y, x0, y0, x1, y1, r) {
		if (x < x0 || x > x1 || y < y0 || y > y1) return false;
		const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
		return dx * dx + dy * dy <= r * r + .5;
	}
	/** How far a point is from the line from a to b. */
	function fromLine(x, y, ax, ay, bx, by) {
		const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
		return Math.hypot(x - ax - vx * t, y - ay - vy * t);
	}
	/** The cut of each cockpit's glass above the sill: true where a pane is. Each is mirrored about the middle but the raked one. */
	var GLASS = {
		cockpit1: (x, y) => {
			const ax = Math.abs(x - 31.5), ay = Math.abs(y - 21);
			if (ax <= 20.5 && ay <= 18 && ax + ay <= 30) return true;
			const mx = x < 32 ? x : 63 - x;
			if (box(mx, y, -4, 11, 5, 19, 2) || box(mx, y, -4, 24, 5, 33, 2)) return true;
			return mx + y <= 9 && mx >= 0 && y >= 1 && mx <= 7 && y <= 7;
		},
		cockpit6: (x, y) => {
			const mx = x < 32 ? x : 63 - x, ay = Math.abs(y - 21);
			const reach = 24.5 - ay * .62;
			if (31.5 - mx <= reach) return ay <= 17;
			if (31.5 - mx <= reach + 3.2 && ay <= 20.2) return false;
			for (const [ax, ay2, bx, by] of [
				[
					7,
					21,
					-2,
					21
				],
				[
					12,
					11,
					-2,
					3
				],
				[
					12,
					31,
					-2,
					39
				],
				[
					19,
					3,
					14,
					-3
				],
				[
					31.5,
					3,
					31.5,
					-3
				]
			]) if (fromLine(mx, y, ax, ay2, bx, by) < 1.3) return false;
			return true;
		},
		cockpit4: (x, y) => box(x, y, 2, 11, 61, 44, 6) || box(x, y, 4, 2, 59, 5, 2),
		cockpit5: (x, y) => {
			const u = x - (19 - y) * .27;
			return box(u, y, -9, 4, 6, 44, 2) || box(u, y, 11, 4, 52, 44, 3) || box(u, y, 57, 4, 72, 44, 2);
		}
	};
	/**
	* A cockpit from the pilot's seat, looking back at the sitter: space through the glass, the frames round each pane
	* (three pixels: a lit edge, a crown with its fastenings, a shaded edge; light from the upper left), the hull between
	* them, and a console sill with two screens and a row of lamps in the ship's own instrument colour.
	*/
	function paintCanopy(buf, seed, id) {
		const t = TRIMS[id], glass = GLASS[id];
		space(buf, seed);
		const pane = /* @__PURE__ */ new Uint8Array(2432);
		for (let y = 0; y < SILL; y++) for (let x = 0; x < S$2; x++) pane[y * S$2 + x] = glass(x, y) ? 1 : 0;
		const isPane = (x, y) => x >= 0 && x < S$2 && y >= 0 && y < SILL && pane[y * S$2 + x] === 1;
		for (let y = 0; y < SILL; y++) for (let x = 0; x < S$2; x++) {
			if (isPane(x, y)) {
				const band = x + y;
				if ((band === 14 || band === 15 || band === 19) && y < 16) buf.setPixel(x, y, "#c8d8ff", .1);
				continue;
			}
			let d = 9, sx = 0, sy = 0;
			for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
				if (!isPane(x + dx, y + dy)) continue;
				const r = Math.max(Math.abs(dx), Math.abs(dy));
				if (r < d) {
					d = r;
					sx = dx;
					sy = dy;
				} else if (r === d) {
					sx += dx;
					sy += dy;
				}
			}
			if (d > 3) {
				buf.setPixel(x, y, y % 9 === 8 ? t.hull[1] : along(t.hull, .5 - (x + y * 1.4) / 300));
				continue;
			}
			const facing = d === 1 ? -(sx + sy) : d === 3 ? sx + sy : 0;
			let c = d === 2 ? t.frame[4] : facing > 0 ? t.frame[5] : facing < 0 ? t.frame[2] : t.frame[3];
			if (d === 2 && (Math.abs(sy) >= Math.abs(sx) ? x % 4 === 1 : y % 4 === 1)) c = t.bolt;
			buf.setPixel(x, y, c);
		}
		for (let y = SILL; y < S$2; y++) buf.fillRect(0, y, S$2, 1, along(t.hull, y < 44 ? .62 - (y - SILL) * .03 : .4 - (y - SILL) / 90));
		buf.fillRect(0, SILL, S$2, 1, t.frame[5]);
		buf.fillRect(0, 39, S$2, 1, t.frame[3]);
		buf.fillRect(0, 44, S$2, 1, t.hull[0]);
		const cream = id === "cockpit5";
		const lit = cream ? "#1a1410" : t.ink, dim = cream ? "#8a7c5c" : mix(t.face, t.ink, .38);
		for (const left of [true, false]) {
			const x0 = left ? 1 : 52;
			buf.fillRect(x0, 26, 11, 12, t.steel[1]);
			buf.fillRect(x0, 26, 11, 1, t.steel[5]);
			buf.fillRect(x0, 27, 1, 11, t.steel[4]);
			buf.fillRect(x0 + 10, 27, 1, 11, t.steel[2]);
			buf.fillRect(x0 + 1, 27, 9, 8, t.face);
			if (left) {
				for (const [px, py] of [
					[4, 28],
					[3, 29],
					[5, 29],
					[3, 30],
					[6, 30],
					[2, 31],
					[7, 31],
					[2, 32],
					[3, 32],
					[4, 32],
					[5, 32],
					[6, 32],
					[7, 32]
				]) buf.setPixel(x0 + px, py, lit);
				buf.fillRect(x0 + 2, 34, 3, 1, dim);
				buf.fillRect(x0 + 6, 34, 2, 1, dim);
			} else for (let row = 0; row < 4; row++) {
				const len = 2 + Math.floor(hash2(row, 21, seed) * 5);
				buf.fillRect(x0 + 2, 28 + row * 2, 1, 1, dim);
				buf.fillRect(x0 + 4, 28 + row * 2, len, 1, row === 3 && hash2(9, 21, seed) > .6 ? cream ? "#b02010" : "#ff4a3a" : lit);
			}
			if (!cream) buf.fillRect(x0 + 1, 27, 9, 8, t.ink, .1);
			for (let i = 0; i < 4; i++) buf.setPixel(x0 + 2 + i * 2, 36, t.steel[5]);
		}
		for (let i = 0; i < 10; i++) {
			const x = 2 + i * 6 + (i > 4 ? 3 : 0), r = hash2(i, 31, seed);
			buf.fillRect(x, 41, 3, 2, t.hull[0]);
			buf.fillRect(x, 41, 2, 1, r > .86 ? "#ff4a3a" : r > .2 ? t.ink : mix(t.hull[2], t.ink, .3));
		}
		if (id === "cockpit4") for (let x = 0; x < S$2; x++) for (let y = 45; y < 47; y++) buf.setPixel(x, y, (x + y) % 6 < 3 ? "#e89a20" : "#0b090a");
		else if (id === "cockpit5") {
			buf.fillRect(0, SILL, S$2, 1, t.steel[5]);
			buf.fillRect(0, 45, S$2, 1, t.steel[4]);
		} else if (id === "cockpit6") for (let x = 1; x < S$2; x += 4) buf.setPixel(x, 39, t.frame[1]);
		else buf.fillRect(0, 45, S$2, 1, t.frame[2]);
		vignette(buf, .24);
	}
	/** The PC-17's cockpit: copper frames about a bubble of rounded panes, amber instruments. */
	function paintCockpit1(buf, seed) {
		paintCanopy(buf, seed, "cockpit1");
	}
	/** The DE-32's cockpit: blue steel frames fanning from the nose, green instruments. */
	function paintCockpit6(buf, seed) {
		paintCanopy(buf, seed, "cockpit6");
	}
	/** The FF-37's cockpit: one long band of glass in sand frames, red instruments. */
	function paintCockpit4(buf, seed) {
		paintCanopy(buf, seed, "cockpit4");
	}
	/** The ivory of the car's wheel, visors and dial faces, dark to light (cockpit-gen's car.cjs paints the same). */
	var IVORY = [
		"#2c251c",
		"#54493a",
		"#86775e",
		"#b2a284",
		"#d2c4a4",
		"#e8dec4",
		"#f8f2e2"
	];
	/** The car's cherry red, for the needles. */
	var CHERRY = "#c02428";
	/**
	* The HC-5 from the driver's seat, looking back at the sitter: one wide windshield in a chrome frame, curving round
	* at its ends; ivory sun visors and the mirror along the roof; a seafoam dash with chrome strips; the rim of the
	* ivory wheel in the lower left and two chrome-ringed dials in the lower right. Her paint is the list's.
	*/
	function paintCar(buf, seed) {
		const p = COCKPIT_PAINT.car, sea = p.hull, chrome = p.frame, steel = p.steel;
		space(buf, seed);
		const pane = (x, y) => {
			const bow = Math.round(Math.abs(y - 24) / 9);
			return box(x, y, 4 + bow, 9, 59 - bow, 37, 7);
		};
		for (let y = 0; y < SILL; y++) for (let x = 0; x < S$2; x++) {
			if (pane(x, y)) {
				if ((x + y === 30 || x + y === 32) && y < 22) buf.setPixel(x, y, "#d8f0ff", .12);
				continue;
			}
			let d = 9;
			for (let dy = -2; dy <= 2 && d > 1; dy++) for (let dx = -2; dx <= 2; dx++) if (pane(x + dx, y + dy)) d = Math.min(d, Math.max(Math.abs(dx), Math.abs(dy)));
			if (d === 1) buf.setPixel(x, y, x < 32 && y < 30 ? chrome[5] : chrome[3]);
			else if (d === 2) buf.setPixel(x, y, chrome[1]);
			else buf.setPixel(x, y, y < 9 ? along(sea, .05 + y * .012) : along(sea, .22 + Math.abs(x - 31.5) / 180));
		}
		for (const x0 of [6, 40]) {
			for (let y = 1; y < 8; y++) for (let x = x0; x < x0 + 18; x++) {
				if (!box(x, y, x0, 1, x0 + 17, 7, 2)) continue;
				buf.setPixel(x, y, y === 1 ? IVORY[6] : y === 7 ? IVORY[2] : (x + y) % 7 === 0 ? IVORY[4] : IVORY[5]);
			}
			buf.fillRect(x0 + 2, 2, 14, 1, IVORY[4]);
		}
		buf.fillRect(31, 0, 2, 4, chrome[3]);
		for (let y = 4; y < 9; y++) for (let x = 26; x < 38; x++) if (box(x, y, 26, 4, 37, 8, 2)) buf.setPixel(x, y, y === 4 || x === 26 ? chrome[5] : y === 8 || x === 37 ? chrome[1] : "#0c1a26");
		buf.fillRect(28, 5, 3, 1, "#5a7890");
		for (let y = SILL; y < S$2; y++) buf.fillRect(0, y, S$2, 1, along(sea, y < 43 ? .72 - (y - SILL) * .05 : .42 - (y - SILL) / 70));
		buf.fillRect(0, SILL, S$2, 1, chrome[5]);
		buf.fillRect(0, 39, S$2, 1, chrome[3]);
		buf.fillRect(0, 47, S$2, 1, chrome[4]);
		buf.fillRect(0, 48, S$2, 1, chrome[1]);
		for (const [cx, cy, a] of [[
			49,
			54,
			.4 + hash2(1, 41, seed) * 1.4
		], [
			58.5,
			54,
			.9 + hash2(2, 41, seed) * 1.2
		]]) {
			for (let y = cy - 5; y <= cy + 5; y++) for (let x = Math.floor(cx - 5); x <= cx + 5; x++) {
				const r = Math.hypot(x + .5 - cx, y + .5 - cy);
				if (r > 4.9) continue;
				buf.setPixel(x, y, r > 3.9 ? x + y < cx + cy ? chrome[5] : chrome[2] : r > 3.2 ? steel[1] : IVORY[5]);
			}
			for (let i = 0; i < 4; i++) buf.setPixel(Math.round(cx - .5 - Math.cos(a) * i * .85), Math.round(cy - .5 - Math.sin(a) * i * .85), CHERRY);
		}
		for (let y = 40; y < S$2; y++) for (let x = 0; x < 30; x++) {
			const r = Math.hypot(x + .5 - 6, y + .5 - 74);
			if (r >= 23 && r < 26.2) buf.setPixel(x, y, r < 23.8 ? IVORY[2] : r > 25.4 ? IVORY[3] : y < 56 ? IVORY[6] : IVORY[5]);
		}
		for (let i = 0; i < 9; i++) {
			buf.setPixel(18 - i, 54 + i, chrome[4]);
			buf.setPixel(19 - i, 54 + i, chrome[2]);
		}
		vignette(buf, .22);
	}
	/** The PG-27's cockpit: tall raked panes in silver and gold, cream dials. */
	function paintCockpit5(buf, seed) {
		paintCanopy(buf, seed, "cockpit5");
	}
	/**
	* A rock standing on the ground row: columns from x0 to x1, each `height(x)` rows tall, in the colours of a face ramp.
	* layered: the colours lie in level beds (a mesa); otherwise they run down the face in streaks (ice).
	*/
	function crag(buf, x0, x1, ground, height, face, rim, shadow, layered) {
		for (let x = x0; x <= x1; x++) {
			const h = Math.round(height(x));
			if (h <= 0) continue;
			const lit = height(x - 1) < h;
			for (let i = 0; i < h; i++) {
				const y = ground - h + i;
				const strata = face[layered ? (Math.floor((ground - y) / 2) + (hash2(x >> 3, y >> 1, 77) > .8 ? 1 : 0)) % face.length : (x + (i >> 3)) % face.length];
				buf.setPixel(x, y, i === 0 ? rim : lit && i < h - 1 ? mix(strata, rim, .45) : height(x + 1) < h ? shadow : strata);
			}
		}
	}
	/** Dust: a desert world under a hard sun. Mesas, a mining camp's headframe and huts, dust on the wind. */
	function paintDust(buf, seed) {
		const HORIZON = 36;
		for (let y = 0; y < HORIZON; y++) {
			const t = y / HORIZON;
			for (let x = 0; x < S$2; x++) buf.setPixel(x, y, along([
				"#5f8a9c",
				"#86a7a8",
				"#c4bf9a",
				"#ecd9a8"
			], t + (bayer(x, y) - .5) * .09));
		}
		for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) {
			const r = Math.hypot(dx, dy);
			if (r <= 2.3) buf.setPixel(52 + dx, 6 + dy, "#fffbe8");
			else if (r <= 9) buf.setPixel(52 + dx, 6 + dy, "#fff0c0", (1 - r / 9) * .5);
		}
		const far = (x) => 3 + Math.floor(hash2(Math.floor(x / 7), 3, seed) * 3) * 2;
		for (let x = 0; x < S$2; x++) {
			const h = far(x);
			buf.fillRect(x, HORIZON - h, 1, h, "#c9a777");
			buf.setPixel(x, HORIZON - h, "#dcc08e");
		}
		for (let y = HORIZON; y < S$2; y++) for (let x = 0; x < S$2; x++) {
			const n = hash2(x, y, seed + 7);
			buf.setPixel(x, y, y < 38 ? "#b8935e" : n > .9 ? "#b8935e" : n < .1 ? "#99754a" : y > 52 ? "#94714a" : "#a98450");
		}
		for (const y of [
			41,
			47,
			55
		]) for (let x = 0; x < S$2; x++) if (hash2(x >> 2, y, seed) > .35) buf.setPixel(x, y + Math.round(Math.sin(x / 5 + y)), "#7f6a50", .7);
		const RED = [
			"#b47a50",
			"#a56c44",
			"#8f5a38",
			"#a56c44",
			"#7c4a2e",
			"#8f5a38",
			"#663a24"
		];
		const bump = hash2(1, 5, seed) > .5 ? 2 : 0;
		crag(buf, 0, 15, 37, (x) => x < 0 ? 16 : x <= 5 ? 17 + bump : x <= 9 ? 13 : x <= 12 ? 8 : x <= 15 ? 3 : 0, RED, "#d09a6c", "#4a2a1a", true);
		const D = "#4f3122", L = "#84553a";
		for (let y = 12; y <= HORIZON; y++) {
			const w = (y - 12) * .22;
			buf.setPixel(Math.round(56 - w), y, D);
			buf.setPixel(Math.round(58 + w), y, L);
			if ((y - 12) % 6 === 5) for (let x = Math.round(56 - w); x <= Math.round(58 + w); x++) buf.setPixel(x, y, D);
		}
		for (let i = 0; i < 6; i++) {
			buf.setPixel(52 + i, 23 + i, D, .9);
			buf.setPixel(62 - i, 23 + i, L, .9);
		}
		buf.fillRect(55, 10, 5, 2, D);
		buf.fillRect(56, 9, 3, 1, L);
		buf.setPixel(57, 10, "#d09a6c");
		for (let y = 12; y < 30; y += 2) buf.setPixel(57, y, "#2e1a10");
		buf.setPixel(57, 8, hash2(2, 5, seed) > .3 ? "#ff5a30" : "#7c2a1a");
		buf.fillRect(47, 31, 7, 5, "#c9a777");
		buf.fillRect(47, 30, 7, 1, "#f0d9a8");
		buf.fillRect(47, 35, 7, 1, "#7a5c3c");
		buf.fillRect(49, 32, 2, 4, "#2b1a12");
		buf.setPixel(52, 32, "#5f8a9c");
		for (let i = 0; i < 4; i++) buf.fillRect(59 + i, 35 - (3 - Math.abs(i - 1)), 1, 4 - Math.abs(i - 1), i < 2 ? L : D);
		buf.fillRect(54, 37, 6, 1, "#000000", .22);
		buf.fillRect(16, 37, 3, 1, "#000000", .2);
		for (let i = 0; i < 16; i++) {
			const x = Math.floor(hash2(i, 41, seed) * S$2), y = 8 + Math.floor(hash2(i, 42, seed) * 50);
			buf.fillRect(x, y, 3, 1, "#f0d9a8", .42);
		}
		vignette(buf, .2);
	}
	/** Frost: an ice world at polar dusk. Blue ice in spires, a station's lit dome and mast, snow falling. */
	function paintFrost(buf, seed) {
		const HORIZON = 35;
		for (let y = 0; y < HORIZON; y++) {
			const t = y / HORIZON;
			for (let x = 0; x < S$2; x++) buf.setPixel(x, y, along([
				"#0a1a2c",
				"#0e2236",
				"#16304a",
				"#274a6c",
				"#467cab",
				"#8fbbd9"
			], t * t * .55 + t * .45 + (bayer(x, y) - .5) * .07));
		}
		for (let i = 0; i < 14; i++) {
			const x = Math.floor(hash2(i, 1, seed) * S$2), y = Math.floor(hash2(i, 2, seed) * 16);
			buf.setPixel(x, y, "#d6eefb", .5 + hash2(i, 3, seed) * .5);
		}
		for (let x = 0; x < S$2; x++) {
			const h = 2 + Math.floor(hash2(Math.floor(x / 6), 4, seed) * 3);
			buf.fillRect(x, HORIZON - h, 1, h, "#5892c2");
			buf.setPixel(x, HORIZON - h, "#9fd0ee");
		}
		for (let y = HORIZON; y < S$2; y++) for (let x = 0; x < S$2; x++) {
			const n = hash2(x, y, seed + 7), drift = Math.sin(x / 7 + y / 3) > .55;
			buf.setPixel(x, y, y === HORIZON ? "#dde6ee" : drift ? "#c4d2e0" : n > .93 ? "#dde6ee" : n < .08 ? "#8fa9c2" : "#aebfd2");
		}
		for (let x = 0; x < S$2; x++) if (x % 3) {
			buf.setPixel(x, 46 + Math.round(x / 16), "#93a3b4", .6);
			buf.setPixel(x, 50 + Math.round(x / 12), "#93a3b4", .6);
		}
		const ICE = [
			"#9fd0ee",
			"#7fb9e0",
			"#6aa6d2",
			"#7fb9e0",
			"#5892c2",
			"#6aa6d2",
			"#467cab"
		];
		const lean = hash2(1, 6, seed) > .5 ? 1 : 0;
		crag(buf, 48, 63, 36, (x) => {
			const peaks = [
				[51, 9],
				[55 + lean, 21],
				[60, 14],
				[63, 17]
			];
			let h = 0;
			for (const [px, ph] of peaks) h = Math.max(h, ph - Math.abs(x - px) * 2.6);
			return x > 63 ? 12 : x < 48 ? 0 : h;
		}, ICE, "#d6eefb", "#2f5f8a", false);
		for (let y = 0; y < 8; y++) {
			const w = Math.round(Math.sqrt(64 - (7 - y) * (7 - y)));
			for (let x = 6 - w; x <= 6 + w; x++) buf.setPixel(x, 28 + y, x - 6 < -w * .4 ? "#b6d0e4" : x - 6 > w * .5 ? "#3f6f9c" : "#88abc8");
		}
		for (let x = 0; x <= 13; x++) buf.setPixel(x, 36, "#345f88");
		for (const x of [
			2,
			6,
			10
		]) {
			buf.fillRect(x, 32, 2, 2, "#ffd890");
			buf.fillRect(x - 1, 31, 4, 4, "#ffd890", .16);
		}
		buf.fillRect(1, 37, 12, 2, "#ffd890", .14);
		for (let y = 10; y < 28; y++) buf.setPixel(11, y, y % 5 === 0 ? "#b6d0e4" : "#4c80ae");
		buf.fillRect(9, 16, 5, 1, "#4c80ae");
		buf.setPixel(11, 9, hash2(2, 6, seed) > .3 ? "#ff5a30" : "#8a3020");
		buf.fillRect(10, 8, 3, 3, "#ff5a30", .18);
		buf.fillRect(2, 22, 4, 1, "#b6d0e4");
		buf.fillRect(1, 21, 1, 1, "#b6d0e4");
		buf.fillRect(6, 21, 1, 1, "#b6d0e4");
		buf.fillRect(4, 23, 1, 5, "#4c80ae");
		for (let i = 0; i < 26; i++) {
			const x = Math.floor(hash2(i, 51, seed) * S$2), y = Math.floor(hash2(i, 52, seed) * 56);
			buf.setPixel(x, y, "#ffffff", .55 + hash2(i, 53, seed) * .4);
		}
		vignette(buf, .26);
	}
	/** The hangar's own neutral steel, dark to light: the ramp cockpit-gen's dock is painted in. */
	var DECK = [
		"#05060a",
		"#0b0d13",
		"#12151d",
		"#1a1e28",
		"#242a36",
		"#313847",
		"#454e60"
	];
	/**
	* Freeport's Hangar Bay, the dock every ship is boarded from: plated wall, girders with warning lamps, warm ceiling
	* lamps and the pools of light under them, a hazard stripe along the deck's edge, a hull parked on her legs far off.
	*/
	function paintHangarBay(buf, seed) {
		const FLOOR = 40;
		for (let y = 0; y < S$2; y++) for (let x = 0; x < S$2; x++) {
			const t = y < FLOOR ? .3 + y / 110 - Math.abs(x - 32) / 230 : .62 - (y - FLOOR) / 34;
			buf.setPixel(x, y, along(y < FLOOR ? DECK.slice(1, 5) : DECK.slice(0, 5), t + (bayer(x, y) - .5) * .12));
		}
		for (const y of [12, 25]) {
			buf.fillRect(0, y, S$2, 1, DECK[0]);
			buf.fillRect(0, y + 1, S$2, 1, DECK[4]);
		}
		for (let i = 0; i < 26; i++) buf.setPixel(Math.floor(hash2(i, 62, seed) * S$2), 5 + Math.floor(hash2(i, 63, seed) * 34), DECK[hash2(i, 64, seed) < .5 ? 1 : 3]);
		for (const lx of [
			10,
			32,
			54
		]) {
			for (let y = 4; y < FLOOR; y++) {
				const w = 3 + (y - 4) * .34;
				for (let x = Math.floor(lx - w); x <= lx + w; x++) {
					const e = Math.abs(x - lx) / w, a = .62 * (1 - (y - 4) / 54) * (1 - e * e * e);
					buf.setPixel(x, y, "#d8b060", a * .16);
					if (a > bayer(x, y) * .9) buf.setPixel(x, y, y < 16 ? "#ffe9b0" : "#d8b060", .06 + a * .22);
				}
			}
			buf.fillRect(lx - 4, 1, 9, 1, DECK[0]);
			buf.fillRect(lx - 4, 2, 9, 1, "#fff0c8");
			buf.fillRect(lx - 3, 3, 7, 1, "#e6c88c");
			buf.fillRect(lx - 4, 4, 9, 1, DECK[0]);
		}
		for (const gx of [
			2,
			20,
			42,
			60
		]) for (let y = 0; y < FLOOR; y++) {
			buf.setPixel(gx - 1, y, DECK[0]);
			buf.setPixel(gx, y, DECK[6]);
			buf.setPixel(gx + 1, y, DECK[4]);
			buf.setPixel(gx + 2, y, DECK[0]);
			if (y % 6 === 3) buf.setPixel(gx + 1, y, DECK[2]);
		}
		for (const [gx, n] of [[2, 0], [60, 1]]) {
			const on = hash2(n, 61, seed) > .35;
			buf.fillRect(gx - 1, 18, 4, 3, DECK[0]);
			buf.fillRect(gx, 19, 2, 1, on ? "#ff5a30" : "#46140c");
			if (on) buf.fillRect(gx - 2, 17, 6, 5, "#ff5a30", .14);
		}
		const HULL = hash2(3, 61, seed) > .5 ? {
			dark: "#47221a",
			mid: "#9f5f4d",
			hi: "#c49186"
		} : {
			dark: "#34405a",
			mid: "#5c6d91",
			hi: "#8494b6"
		};
		buf.fillRect(5, 29, 11, 4, HULL.mid);
		buf.fillRect(6, 28, 9, 1, HULL.hi);
		buf.fillRect(6, 33, 9, 1, HULL.dark);
		buf.fillRect(4, 30, 1, 2, HULL.dark);
		buf.fillRect(16, 30, 1, 2, HULL.mid);
		buf.setPixel(17, 31, HULL.dark);
		buf.fillRect(5, 26, 2, 2, HULL.mid);
		buf.setPixel(5, 25, HULL.dark);
		buf.fillRect(5, 31, 11, 1, HULL.dark);
		buf.fillRect(13, 29, 2, 1, "#80c8e0");
		buf.setPixel(9, 30, DECK[0]);
		buf.setPixel(9, 31, DECK[0]);
		for (const lx of [7, 14]) {
			buf.fillRect(lx, 34, 1, 5, DECK[1]);
			buf.setPixel(lx - 1, 39, DECK[1]);
			buf.setPixel(lx + 1, 39, DECK[1]);
		}
		buf.fillRect(4, 39, 14, 1, "#000000", .3);
		buf.fillRect(0, FLOOR, S$2, 1, DECK[6]);
		buf.fillRect(0, 41, S$2, 1, DECK[0]);
		for (let x = 0; x < S$2; x++) for (let y = 42; y < 45; y++) buf.setPixel(x, y, (x + y) % 8 < 4 ? "#c8962a" : DECK[0]);
		for (let x = -16; x < 88; x += 12) for (let y = 45; y < S$2; y++) buf.setPixel(x + Math.round((y - FLOOR) * (x - 32) / 40), y, DECK[0]);
		vignette(buf, .3);
	}
	/** The Mercenaries' grey, the one colour the list knows them by, and its shades. */
	var MERC = {
		ink: "#7a8490",
		hi: "#a8b0ba",
		lo: "#4a525c",
		night: "#14161a"
	};
	/**
	* Freeport's concourse: the station's long hall under strip lights, hung with the Mercenaries' grey banners and
	* their patch, a board of berths over the way through.
	*/
	function paintFreeport(buf, seed) {
		fill(buf, "#12161d");
		for (let y = 9; y < 54; y++) buf.fillRect(0, y, S$2, 1, along([
			"#161b24",
			"#1c222c",
			"#141820"
		], (y - 9) / 45));
		buf.fillRect(0, 0, S$2, 9, "#1c222c");
		buf.fillRect(0, 8, S$2, 1, "#2a323c");
		for (let x = 3; x < S$2; x += 15) {
			buf.fillRect(x, 1, 10, 2, "#d0d8e0", .7);
			buf.fillRect(x + 1, 3, 8, 5, "#d0d8e0", .09);
		}
		buf.fillRect(21, 4, 22, 7, "#0a0c10");
		buf.fillRect(21, 4, 22, 1, "#3a4450");
		for (let i = 0; i < 6; i++) {
			const open = hash2(i, 71, seed) > .4, x = 23 + i % 3 * 7, y = 6 + Math.floor(i / 3) * 2;
			buf.fillRect(x, y, 2, 1, open ? "#38c070" : "#c8a040");
			buf.fillRect(x + 3, y, 2, 1, "#5a6470");
		}
		for (const x of [0, 62]) {
			buf.fillRect(x, 9, 2, 46, "#2a323c");
			buf.fillRect(x, 9, 1, 46, "#3a4450");
		}
		buf.fillRect(16, 9, 1, 40, "#2a323c");
		buf.fillRect(47, 9, 1, 40, "#2a323c");
		buf.fillRect(0, 38, 16, 2, MERC.ink, .75);
		buf.fillRect(48, 38, 16, 2, MERC.ink, .75);
		buf.fillRect(0, 40, 16, 1, MERC.night);
		buf.fillRect(48, 40, 16, 1, MERC.night);
		for (const x0 of [3, 50]) {
			buf.fillRect(x0 - 1, 11, 13, 1, "#5a6470");
			for (let y = 12; y < 34; y++) {
				const cut = y > 28 ? y - 28 : 0;
				for (let x = x0 + cut; x < x0 + 11 - cut; x++) buf.setPixel(x, y, x === x0 + cut ? MERC.hi : x === x0 + 10 - cut ? MERC.lo : (x + y * 3) % 7 === 0 ? MERC.lo : MERC.ink);
			}
			buf.fillRect(x0 + 2, 15, 7, 7, MERC.hi);
			buf.fillRect(x0 + 3, 16, 5, 5, MERC.night);
			for (let i = 0; i < 5; i++) {
				buf.setPixel(x0 + 3 + i, 16 + i, "#d8dee6");
				buf.setPixel(x0 + 7 - i, 16 + i, "#d8dee6");
			}
			buf.fillRect(x0 + 2, 24, 7, 1, MERC.night, .6);
		}
		buf.fillRect(1, 44, 3, 2, hash2(1, 72, seed) > .5 ? "#40a0c8" : "#38c070", .7);
		buf.fillRect(60, 44, 3, 2, "#40a0c8", .5);
		buf.fillRect(0, 55, S$2, 9, "#0e1116");
		buf.fillRect(0, 55, S$2, 1, "#3a4450");
		buf.fillRect(0, 57, S$2, 2, MERC.ink, .5);
		vignette(buf, .3);
	}
	// src/config/space.ts
	var SPACE_CONFIG = {
		name: "Space",
		genders: {
			male: .45,
			female: .45,
			androgynous: .1
		},
		faceShapes: [
			"round",
			"square",
			"pointed",
			"oval"
		],
		skinTones: {
			pale: 1,
			fair: 1,
			light: 1.2,
			olive: 1.1,
			medium: 1.5,
			tan: 1.2,
			brown: 1.1,
			dark: 1,
			deep: .8
		},
		hairColors: {
			black: 2,
			brown: 2.5,
			auburn: 1,
			blonde: 1.5,
			ginger: .6,
			gray: .8,
			white: .3,
			cyan: .15,
			purple: .1,
			pink: .1
		},
		eyeColors: {
			brown: 3,
			blue: 1.5,
			green: 1,
			hazel: 1,
			gray: .5,
			red: .1,
			gold: .1,
			cybernetic: .15
		},
		hairStyles: {
			male: [
				"short",
				"bald",
				"shaved",
				"buzz",
				"slicked",
				"spiky",
				"mohawk",
				"medium",
				"afro",
				"undercut",
				"mullet",
				"pompadour",
				"bob",
				"long",
				"wavy"
			],
			female: [
				"long",
				"medium",
				"ponytail",
				"short",
				"curly",
				"shaved",
				"wavy",
				"afro",
				"undercut",
				"bob",
				"bun",
				"pigtails",
				"mullet",
				"pompadour"
			],
			androgynous: [
				"short",
				"medium",
				"slicked",
				"spiky",
				"long",
				"shaved",
				"buzz",
				"wavy",
				"undercut",
				"bob",
				"bun",
				"mullet",
				"pigtails",
				"pompadour",
				"afro"
			]
		},
		facialHair: {
			male: [
				"stubble",
				"goatee",
				"full_beard",
				"mustache",
				"none",
				"mutton_chops",
				"soul_patch",
				"van_dyke",
				"handlebar",
				"chinstrap"
			],
			female: ["none"],
			androgynous: [
				"none",
				"stubble",
				"soul_patch",
				"mustache"
			]
		},
		noses: [
			"normal",
			"small",
			"wide",
			"pointed",
			"flat"
		],
		eyeShapes: {
			round: 4,
			almond: 2,
			large: 1.5,
			narrow: 1.5,
			small: 1
		},
		hairStylesExtra: {
			male: [
				"coils",
				"locs",
				"cornrows",
				"braids"
			],
			female: [
				"pixie",
				"long_bangs",
				"long_wavy",
				"curly_long",
				"space_buns",
				"side_braid",
				"braids",
				"locs",
				"coils",
				"cornrows"
			],
			androgynous: [
				"pixie",
				"locs",
				"braids",
				"coils",
				"cornrows",
				"long_bangs"
			]
		},
		headCoverings: {
			male: ["turban"],
			female: ["hijab", "turban"],
			androgynous: ["turban", "hood"]
		},
		ages: {
			adult: 8,
			older: 2
		},
		skinMarks: {
			none: 8,
			freckles: 1,
			mole: .6,
			beauty_mark: .5
		},
		headwear: [
			"none",
			"cap",
			"fedora",
			"bandana",
			"beanie",
			"bowler",
			"headband",
			"ushanka"
		],
		accessories: [
			"none",
			"glasses",
			"earring",
			"shades",
			"necklace",
			"monocle",
			"nose_ring"
		],
		chances: {
			headwear: .7,
			earring: .25,
			scar: .15,
			glasses: .16,
			civilianHat: .2,
			headCovering: .06
		},
		civilian: {
			garments: [
				"casual",
				"tshirt",
				"buttonup",
				"sweater",
				"hoodie",
				"vest",
				"polo",
				"jacket"
			],
			colorways: [
				"civilian_brown",
				"civilian_blue",
				"civilian_green",
				"neutral"
			],
			backgrounds: [
				"station",
				"nebula",
				"cantina",
				"nightcity",
				"hangar",
				"planet"
			],
			wearsHeadwear: false,
			wearsAccessories: false
		},
		jobs: {
			pirate: {
				garments: [
					"coat",
					"vest",
					"poncho"
				],
				colorway: "pirate_red",
				colorways: ["pirate_black", "pirate_brown"],
				backgrounds: [
					"cantina",
					"bridge",
					"nebula",
					"nightcity",
					"cargo"
				],
				headwear: [
					"bandana",
					"tricorn",
					"none",
					"hood",
					"cowboy",
					"headband"
				],
				facialHair: [
					"full_beard",
					"stubble",
					"goatee",
					"mutton_chops",
					"handlebar",
					"van_dyke"
				],
				accessories: [
					"eyepatch",
					"earring",
					"scar",
					"none",
					"cigar",
					"necklace"
				]
			},
			bounty_hunter: {
				label: "bounty hunter",
				garments: [
					"armor",
					"jacket",
					"vacsuit"
				],
				colorway: "hunter_leather",
				colorways: ["smuggler_dark", "pirate_brown"],
				backgrounds: [
					"hangar",
					"station",
					"planet",
					"cockpit",
					"engine"
				],
				headwear: [
					"helmet",
					"hood",
					"none",
					"cap",
					"ushanka",
					"visor_hat"
				],
				facialHair: [
					"stubble",
					"goatee",
					"none",
					"mustache",
					"chinstrap",
					"soul_patch"
				],
				accessories: [
					"scar",
					"cybernetic",
					"glasses",
					"none",
					"visor",
					"shades"
				]
			},
			patrol_guard: {
				label: "patrol guard",
				garments: [
					"uniform",
					"armor",
					"flightsuit"
				],
				colorway: "military_blue",
				colorways: ["military_gray"],
				backgrounds: [
					"bridge",
					"station",
					"cockpit",
					"hangar"
				],
				headwear: [
					"helmet",
					"cap",
					"none",
					"beret",
					"pilot_cap"
				],
				facialHair: [
					"none",
					"mustache",
					"stubble",
					"handlebar"
				],
				accessories: [
					"none",
					"glasses",
					"visor"
				]
			},
			escort: {
				garments: [
					"uniform",
					"buttonup",
					"flightsuit"
				],
				colorway: "military_gray",
				colorways: ["military_blue"],
				backgrounds: [
					"bridge",
					"cockpit",
					"station",
					"hangar"
				],
				headwear: [
					"helmet",
					"cap",
					"none",
					"beret"
				],
				facialHair: [
					"stubble",
					"none",
					"goatee",
					"soul_patch"
				],
				accessories: [
					"glasses",
					"none",
					"scar",
					"visor"
				]
			},
			trader: {
				garments: [
					"vest",
					"buttonup",
					"apron"
				],
				colorway: "civilian_brown",
				colorways: ["civilian_blue", "civilian_green"],
				backgrounds: [
					"cantina",
					"station",
					"cargo",
					"nightcity",
					"hangar"
				],
				headwear: [
					"fedora",
					"cap",
					"none",
					"bowler",
					"top_hat"
				],
				facialHair: [
					"mustache",
					"none",
					"goatee",
					"stubble",
					"handlebar",
					"van_dyke"
				],
				accessories: [
					"glasses",
					"none",
					"earring",
					"monocle",
					"necklace"
				]
			},
			miner: {
				garments: [
					"overalls",
					"jumpsuit",
					"hazmat"
				],
				colorway: "miner_orange",
				colorways: ["miner_yellow"],
				backgrounds: [
					"engine",
					"planet",
					"hangar",
					"cargo"
				],
				headwear: [
					"hardhat",
					"cap",
					"goggles_up",
					"bandana",
					"ushanka"
				],
				facialHair: [
					"stubble",
					"full_beard",
					"none",
					"chinstrap"
				],
				accessories: [
					"goggles",
					"none",
					"scar",
					"mask"
				]
			},
			salvager: {
				garments: [
					"overalls",
					"hazmat",
					"vacsuit"
				],
				colorway: "civilian_green",
				colorways: ["miner_yellow", "civilian_brown"],
				backgrounds: [
					"hangar",
					"engine",
					"cargo",
					"planet"
				],
				headwear: [
					"cap",
					"goggles_up",
					"bandana",
					"none",
					"hardhat"
				],
				facialHair: [
					"stubble",
					"goatee",
					"none",
					"chinstrap"
				],
				accessories: [
					"goggles",
					"mask",
					"none",
					"scar"
				]
			},
			smuggler: {
				garments: [
					"jacket",
					"hoodie",
					"racer"
				],
				colorway: "smuggler_dark",
				colorways: ["pirate_black", "hunter_leather"],
				backgrounds: [
					"nightcity",
					"cantina",
					"cargo",
					"nebula",
					"cockpit"
				],
				headwear: [
					"hood",
					"cap",
					"fedora",
					"none",
					"bowler"
				],
				facialHair: [
					"stubble",
					"goatee",
					"none",
					"soul_patch",
					"van_dyke"
				],
				accessories: [
					"scar",
					"earring",
					"glasses",
					"none",
					"shades",
					"cigar"
				]
			},
			pilot: {
				garments: [
					"flightsuit",
					"racer",
					"vacsuit"
				],
				colorway: "military_blue",
				colorways: ["civilian_blue"],
				backgrounds: [
					"cockpit",
					"bridge",
					"hangar",
					"nebula"
				]
			}
		},
		factions: {
			settlers: {
				label: "Settlers",
				jewels: ["#6ecf7a", "#b8c86a"],
				nights: ["#14301c", "#2a3014"],
				mark: "leaf",
				colorways: ["faction_settlers", "faction_settlers_b"]
			},
			corp: {
				label: "Corp",
				jewels: ["#3d8fd4", "#5a6ec8"],
				nights: ["#0c2234", "#14182e"],
				mark: "rank",
				colorways: ["faction_corp", "faction_corp_b"]
			},
			pirates: {
				label: "Pirates",
				jewels: ["#c83a48"],
				nights: ["#2a1014"],
				mark: "sash",
				colorways: ["faction_pirates"]
			},
			cult: {
				label: "Cult",
				jewels: ["#8a4ec8"],
				nights: ["#1a1028"],
				mark: "medallion",
				colorways: ["faction_cult"]
			},
			nomads: {
				label: "Nomads",
				jewels: ["#d4893a"],
				nights: ["#2a180c"],
				mark: "wrap",
				colorways: ["faction_nomads"]
			},
			independent: {
				label: "Mercenaries",
				jewels: ["#7a8490"],
				nights: ["#14161a"],
				mark: "patch",
				colorways: ["faction_independent"]
			}
		},
		scenes: {
			hangar: paintHangar,
			nebula: paintNebula,
			cockpit: paintCockpit,
			cantina: paintCantina,
			station: paintStation,
			engine: paintEngine,
			planet: paintPlanet,
			bridge: paintBridge,
			cargo: paintCargo,
			nightcity: paintNightcity,
			cockpit1: paintCockpit1,
			cockpit6: paintCockpit6,
			cockpit4: paintCockpit4,
			cockpit5: paintCockpit5,
			car: paintCar,
			dust: paintDust,
			frost: paintFrost,
			hangarbay: paintHangarBay,
			freeport: paintFreeport
		},
		sceneLabels: {
			cockpit1: `${COCKPITS.cockpit1.name} cockpit`,
			cockpit6: `${COCKPITS.cockpit6.name} cockpit`,
			cockpit4: `${COCKPITS.cockpit4.name} cockpit`,
			cockpit5: `${COCKPITS.cockpit5.name} cockpit`,
			car: `${COCKPITS.car.name} space car`,
			dust: PLACES.dust.name,
			frost: PLACES.frost.name,
			hangarbay: PLACES.hangar.name,
			freeport: PLACES.freeport.name
		},
		colorways: [
			{
				value: "pirate_red",
				label: "Corsair Red"
			},
			{
				value: "pirate_black",
				label: "Void Black"
			},
			{
				value: "pirate_brown",
				label: "Tar Brown"
			},
			{
				value: "military_blue",
				label: "Fleet Blue"
			},
			{
				value: "military_gray",
				label: "Gunmetal"
			},
			{
				value: "civilian_brown",
				label: "Dust Brown"
			},
			{
				value: "civilian_blue",
				label: "Harbor Blue"
			},
			{
				value: "civilian_green",
				label: "Moss Green"
			},
			{
				value: "miner_orange",
				label: "Hazard Orange"
			},
			{
				value: "miner_yellow",
				label: "Strip-mine Yellow"
			},
			{
				value: "smuggler_dark",
				label: "Smoke Gray"
			},
			{
				value: "hunter_leather",
				label: "Worn Leather"
			},
			{
				value: "neutral",
				label: "Station Gray"
			},
			{
				value: "faction_settlers",
				label: "Settler Leaf"
			},
			{
				value: "faction_settlers_b",
				label: "Settler Straw"
			},
			{
				value: "faction_corp",
				label: "Corp Steel"
			},
			{
				value: "faction_corp_b",
				label: "Corp Indigo"
			},
			{
				value: "faction_pirates",
				label: "Pirate Blood"
			},
			{
				value: "faction_cult",
				label: "Cult Incense"
			},
			{
				value: "faction_nomads",
				label: "Nomad Brass"
			},
			{
				value: "faction_independent",
				label: "Lane Slate"
			}
		],
		options: {
			skin: [
				{
					value: "pale",
					label: "Pale"
				},
				{
					value: "fair",
					label: "Fair"
				},
				{
					value: "light",
					label: "Light"
				},
				{
					value: "olive",
					label: "Olive"
				},
				{
					value: "medium",
					label: "Medium"
				},
				{
					value: "tan",
					label: "Tan"
				},
				{
					value: "brown",
					label: "Brown"
				},
				{
					value: "dark",
					label: "Dark"
				},
				{
					value: "deep",
					label: "Deep"
				}
			],
			hairColor: [
				{
					value: "black",
					label: "Black"
				},
				{
					value: "brown",
					label: "Brown"
				},
				{
					value: "auburn",
					label: "Auburn"
				},
				{
					value: "blonde",
					label: "Blonde"
				},
				{
					value: "ginger",
					label: "Ginger"
				},
				{
					value: "red",
					label: "Red"
				},
				{
					value: "gray",
					label: "Gray"
				},
				{
					value: "white",
					label: "White"
				},
				{
					value: "cyan",
					label: "Cyan"
				},
				{
					value: "blue",
					label: "Blue"
				},
				{
					value: "purple",
					label: "Purple"
				},
				{
					value: "pink",
					label: "Pink"
				}
			],
			eyeColor: [
				{
					value: "brown",
					label: "Brown"
				},
				{
					value: "blue",
					label: "Blue"
				},
				{
					value: "green",
					label: "Green"
				},
				{
					value: "hazel",
					label: "Hazel"
				},
				{
					value: "gray",
					label: "Gray"
				},
				{
					value: "amber",
					label: "Amber"
				},
				{
					value: "gold",
					label: "Gold"
				},
				{
					value: "red",
					label: "Red"
				},
				{
					value: "cybernetic",
					label: "Cybernetic"
				}
			]
		}
	};
	// src/config/drawable.ts
	/**
	* What the painters can draw. A config may only pick from these; anything
	* else silently falls back to a default look, which checkAvatarConfig flags.
	*
	* Add a value here only together with the painter code that draws it
	* (test/config.test.ts renders every value and fails on one that draws
	* nothing new).
	*/
	/** Headwear the portrait (PortraitHeadwear) and walker paint. */
	var DRAWABLE_HEADWEAR = [
		"none",
		"fedora",
		"cap",
		"bandana",
		"tricorn",
		"hardhat",
		"helmet",
		"goggles_up",
		"hood",
		"beanie",
		"beret",
		"cowboy",
		"headset",
		"visor_hat",
		"turban",
		"pilot_cap",
		"bowler",
		"top_hat",
		"ushanka",
		"headband",
		"hijab",
		"bicorne",
		"admiral_hat",
		"captain_cap",
		"kerchief"
	];
	/** Skin marks PortraitHead can draw. */
	var DRAWABLE_SKIN_MARKS = [
		"none",
		"freckles",
		"mole",
		"beauty_mark"
	];
	/** Ages PortraitHead can draw (older adds lines to the face). */
	var DRAWABLE_AGES = ["adult", "older"];
	/** Accessories the portrait paints (the walker shows a readable subset: no scar, no cybernetic). */
	var DRAWABLE_ACCESSORIES = [
		"none",
		"glasses",
		"shades",
		"visor",
		"eyepatch",
		"eyepatch_right",
		"earring",
		"scar",
		"goggles",
		"mask",
		"cybernetic",
		"monocle",
		"cigar",
		"necklace",
		"nose_ring"
	];
	var DRAWABLE_NOSES = [
		"normal",
		"small",
		"wide",
		"pointed",
		"flat"
	];
	/** Eye shapes PortraitEyes can draw. */
	var DRAWABLE_EYE_SHAPES = [
		"round",
		"large",
		"narrow",
		"almond",
		"small"
	];
	var DRAWABLE_GENDERS = [
		"male",
		"female",
		"androgynous"
	];
	/** Backgrounds every config gets on top of its own scenes. */
	var BUILTIN_BACKGROUNDS = [
		"gradient",
		"solid",
		"blur",
		"none"
	];
	var CREED_MARKS = [
		"leaf",
		"rank",
		"sash",
		"medallion",
		"wrap",
		"patch"
	];
	var GARMENT_FAMILY = {
		casual: "slim",
		tshirt: "slim",
		vneck: "slim",
		scoop: "slim",
		tank: "slim",
		polo: "slim",
		turtleneck: "slim",
		sweater: "slim",
		jacket: "layered",
		coat: "layered",
		hoodie: "layered",
		buttonup: "layered",
		jumpsuit: "suit",
		flightsuit: "suit",
		uniform: "suit",
		overalls: "suit",
		labcoat: "suit",
		hazmat: "suit",
		racer: "suit",
		vacsuit: "suit",
		armor: "bulk",
		vest: "bulk",
		robe: "drape",
		poncho: "drape",
		apron: "drape",
		frock_coat: "layered",
		sailor_stripes: "slim",
		governor_coat: "layered",
		corsair_vest: "bulk"
	};
	/** Every garment key the identity system may emit (AV4 closure check). */
	var ALL_GARMENTS = Object.keys(GARMENT_FAMILY);
	/** Garments the bust and walker paint (keys of GARMENT_FAMILY). */
	var DRAWABLE_GARMENTS = ALL_GARMENTS;
	/** Data-driven sets, read live from the injected JSON (plus config palettes). */
	function drawableHairStyles() {
		return Object.keys(PortraitStylesData.HAIR_STYLES);
	}
	function drawableFacialHair() {
		return Object.keys(PortraitStylesData.FACIAL_HAIR_STYLES);
	}
	function drawableFaceShapes() {
		return PortraitTemplatesData.FACE_TEMPLATE_KEYS;
	}
	function paletteKeys() {
		return {
			skin: PortraitPalettesData.SKIN_PALETTE_KEYS,
			hair: PortraitPalettesData.HAIR_PALETTE_KEYS,
			eye: PortraitPalettesData.EYE_PALETTE_KEYS,
			clothing: PortraitPalettesData.CLOTHING_PALETTE_KEYS
		};
	}
	// src/config/active.ts
	/**
	* The active AvatarConfig. Every roll and painter reads it through
	* getAvatarConfig(); SPACE_CONFIG is active until setAvatarConfig() swaps it.
	*
	*   setAvatarConfig(MY_CONFIG);                        // whole config
	*   setAvatarConfig(extendAvatarConfig(SPACE_CONFIG, { jobs: { ... } }));
	*
	* The switch is global (one look per page), which suits a kit a project
	* copies: set it once at start-up, before drawing.
	*/
	var active = SPACE_CONFIG;
	function getAvatarConfig() {
		return active;
	}
	/**
	* Make `config` the look for everything drawn from now on. Its palettes are
	* layered over the bundled ones. Throws, listing the problems, when a value
	* can't be drawn (call checkAvatarConfig yourself to see them first).
	*/
	function setAvatarConfig(config) {
		const previous = active;
		PortraitPalettesData.setExtras(config.palettes);
		const problems = checkAvatarConfig(config);
		if (problems.length) {
			PortraitPalettesData.setExtras(previous.palettes);
			throw new Error(`avatar config "${config.name}" has values the painters can't draw:\n  ${problems.join("\n  ")}`);
		}
		active = config;
	}
	/** Back to SPACE_CONFIG. */
	function resetAvatarConfig() {
		setAvatarConfig(SPACE_CONFIG);
	}
	/**
	* A new config: `base` with the top-level fields of `patch` replacing its
	* own. Records are replaced, not merged; to add one job, spread the base:
	* `{ jobs: { ...SPACE_CONFIG.jobs, cook: {...} } }`.
	*/
	function extendAvatarConfig(base, patch) {
		return {
			...base,
			...patch,
			civilian: {
				...base.civilian,
				...patch.civilian
			},
			chances: {
				...base.chances,
				...patch.chances
			}
		};
	}
	/** The job's face pools, or undefined when the job keeps the civilian face. */
	function jobFacePools(job) {
		return job && (job.headwear || job.facialHair || job.accessories) ? job : void 0;
	}
	/**
	* Every value in `config` that the painters can't draw, as readable lines.
	* Empty means the config is good. Reads palettes as currently loaded, so
	* call it after the config's palettes are in (setAvatarConfig does).
	*/
	function checkAvatarConfig(config) {
		const out = [];
		const pal = paletteKeys();
		const extra = config.palettes ?? {};
		const has = (list, v, more) => list.includes(v) || !!more?.[v];
		const each = (where, values, ok) => {
			if (!values.length) out.push(`${where}: empty`);
			for (const v of values) if (!ok(v)) out.push(`${where}: "${v}"`);
		};
		const hair = drawableHairStyles();
		const facial = drawableFacialHair();
		const scenes = (v) => BUILTIN_BACKGROUNDS.includes(v) || typeof config.scenes[v] === "function";
		const garment = (v) => DRAWABLE_GARMENTS.includes(v);
		const clothing = (v) => has(pal.clothing, v, extra.clothing);
		each("genders", Object.keys(config.genders), (v) => DRAWABLE_GENDERS.includes(v));
		each("faceShapes", config.faceShapes, (v) => drawableFaceShapes().includes(v));
		each("skinTones", Object.keys(config.skinTones), (v) => has(pal.skin, v, extra.skin));
		each("hairColors", Object.keys(config.hairColors), (v) => has(pal.hair, v, extra.hair));
		each("eyeColors", Object.keys(config.eyeColors), (v) => has(pal.eye, v, extra.eye));
		for (const [g, pool] of Object.entries(config.hairStyles)) each(`hairStyles.${g}`, pool, (v) => hair.includes(v));
		for (const [g, pool] of Object.entries(config.facialHair)) each(`facialHair.${g}`, pool, (v) => facial.includes(v));
		each("noses", config.noses, (v) => DRAWABLE_NOSES.includes(v));
		if (config.eyeShapes) each("eyeShapes", Object.keys(config.eyeShapes), (v) => DRAWABLE_EYE_SHAPES.includes(v));
		for (const [g, pool] of Object.entries(config.hairStylesExtra ?? {})) each(`hairStylesExtra.${g}`, pool, (v) => hair.includes(v));
		for (const [g, pool] of Object.entries(config.headCoverings ?? {})) each(`headCoverings.${g}`, pool, (v) => DRAWABLE_HEADWEAR.includes(v));
		if (config.ages) each("ages", Object.keys(config.ages), (v) => DRAWABLE_AGES.includes(v));
		if (config.skinMarks) each("skinMarks", Object.keys(config.skinMarks), (v) => DRAWABLE_SKIN_MARKS.includes(v));
		each("headwear", config.headwear, (v) => DRAWABLE_HEADWEAR.includes(v));
		each("accessories", config.accessories, (v) => DRAWABLE_ACCESSORIES.includes(v));
		each("civilian.garments", config.civilian.garments, garment);
		each("civilian.colorways", config.civilian.colorways, clothing);
		each("civilian.backgrounds", config.civilian.backgrounds, scenes);
		for (const [k, j] of Object.entries(config.jobs)) {
			each(`jobs.${k}.garments`, j.garments, garment);
			each(`jobs.${k}.colorway`, [j.colorway], clothing);
			if (j.colorways) each(`jobs.${k}.colorways`, j.colorways, clothing);
			each(`jobs.${k}.backgrounds`, j.backgrounds, scenes);
			if (j.headwear) each(`jobs.${k}.headwear`, j.headwear, (v) => DRAWABLE_HEADWEAR.includes(v));
			if (j.facialHair) each(`jobs.${k}.facialHair`, j.facialHair, (v) => facial.includes(v));
			if (j.accessories) each(`jobs.${k}.accessories`, j.accessories, (v) => DRAWABLE_ACCESSORIES.includes(v));
		}
		if (config.jobs[""]) out.push("jobs: \"\" is reserved for no job (use civilian)");
		for (const [k, f] of Object.entries(config.factions)) {
			if (!CREED_MARKS.includes(f.mark)) out.push(`factions.${k}.mark: "${f.mark}"`);
			each(`factions.${k}.jewels`, f.jewels, (v) => /^#[0-9a-f]{6}$/i.test(v));
			each(`factions.${k}.nights`, f.nights, (v) => /^#[0-9a-f]{6}$/i.test(v));
			if (f.colorways) each(`factions.${k}.colorways`, f.colorways, clothing);
		}
		for (const [k, p] of Object.entries(config.scenes)) if (typeof p !== "function") out.push(`scenes.${k}: not a painter function`);
		each("colorways", config.colorways.map((o) => o.value), clothing);
		each("options.skin", config.options.skin.map((o) => o.value), (v) => has(pal.skin, v, extra.skin));
		each("options.hairColor", config.options.hairColor.map((o) => o.value), (v) => has(pal.hair, v, extra.hair));
		each("options.eyeColor", config.options.eyeColor.map((o) => o.value), (v) => has(pal.eye, v, extra.eye));
		if (config.names) {
			for (const k of [
				"male",
				"female",
				"last"
			]) if (!config.names[k]?.length) out.push(`names.${k}: empty`);
		}
		return out;
	}
	var pretty = (v) => v.replace(/_/g, " ");
	var uniq = (xs) => [...new Set(xs)];
	var asOptions = (xs) => uniq(xs).map((v) => ({
		value: v,
		label: pretty(v)
	}));
	/**
	* The editor lists for a config: everything its rolls can produce, in pool
	* order, labelled (option lists and colorway names where it has them).
	*/
	function attributeChoices(config = active) {
		const jobs = Object.values(config.jobs);
		const withLabels = (labelled, rolled) => {
			const seen = new Set(labelled.map((o) => o.value));
			return [...labelled, ...asOptions(rolled.filter((v) => !seen.has(v)))];
		};
		return {
			jobs: Object.entries(config.jobs).map(([value, j]) => ({
				value,
				label: j.label ?? pretty(value)
			})),
			factions: Object.entries(config.factions).map(([value, f]) => ({
				value,
				label: f.label ?? pretty(value)
			})),
			backgrounds: asOptions([
				...Object.keys(config.scenes),
				...config.civilian.backgrounds,
				...jobs.flatMap((j) => j.backgrounds),
				...BUILTIN_BACKGROUNDS
			]).map((o) => {
				const label = config.sceneLabels && Object.prototype.hasOwnProperty.call(config.sceneLabels, o.value) ? config.sceneLabels[o.value] : void 0;
				return label ? {
					value: o.value,
					label
				} : o;
			}),
			genders: asOptions(Object.keys(config.genders)),
			skinTones: withLabels(config.options.skin, Object.keys(config.skinTones)),
			hairStyles: asOptions([...Object.values(config.hairStyles).flat(), ...Object.values(config.hairStylesExtra ?? {}).flat()]),
			hairColors: withLabels(config.options.hairColor, Object.keys(config.hairColors)),
			facialHair: asOptions([
				"none",
				...Object.values(config.facialHair).flat(),
				...jobs.flatMap((j) => j.facialHair ?? [])
			]),
			eyeColors: withLabels(config.options.eyeColor, Object.keys(config.eyeColors)),
			eyeShapes: asOptions(config.eyeShapes ? Object.keys(config.eyeShapes) : DRAWABLE_EYE_SHAPES),
			ages: asOptions(config.ages ? Object.keys(config.ages) : DRAWABLE_AGES),
			skinMarks: asOptions(config.skinMarks ? Object.keys(config.skinMarks) : DRAWABLE_SKIN_MARKS),
			headwear: asOptions([
				"none",
				...config.headwear,
				...jobs.flatMap((j) => j.headwear ?? []),
				...Object.values(config.headCoverings ?? {}).flat()
			]),
			garments: asOptions([...config.civilian.garments, ...jobs.flatMap((j) => j.garments)]),
			colorways: withLabels(config.colorways, [
				...config.civilian.colorways,
				...jobs.flatMap((j) => [j.colorway, ...j.colorways ?? []]),
				...Object.values(config.factions).flatMap((f) => f.colorways ?? [])
			])
		};
	}
	// src/portrait/layers/scenesSea.ts
	var S$1 = 64;
	function sky(buf, top, bottom, to) {
		for (let y = 0; y < to; y++) {
			const t = y / Math.max(1, to - 1);
			buf.fillRect(0, y, S$1, 1, hex(top[0] + (bottom[0] - top[0]) * t, top[1] + (bottom[1] - top[1]) * t, top[2] + (bottom[2] - top[2]) * t));
		}
	}
	function clouds(buf, seed, count, maxY, tone) {
		for (let i = 0; i < count; i++) {
			const x = Math.floor(hash2(i, 11, seed) * S$1);
			const y = 2 + Math.floor(hash2(i, 12, seed) * (maxY - 4));
			const w = 6 + Math.floor(hash2(i, 13, seed) * 8);
			buf.fillRect(x, y, w, 1, tone, .7);
			buf.fillRect(x + 2, y - 1, w - 4, 1, tone, .5);
		}
	}
	function waves(buf, seed, from, deep, mid, crest) {
		buf.fillRect(0, from, S$1, S$1 - from, deep);
		for (let y = from; y < S$1; y++) {
			const band = (y - from) % 3;
			for (let x = 0; x < S$1; x++) {
				const n = hash2(x >> 2, y, seed);
				if (band === 0 && n > .55) buf.setPixel(x, y, mid);
				if (n > .93) buf.setPixel(x, y, crest);
			}
		}
	}
	/** On deck: dusk sky through the rigging, the mainmast on the left, the wheel on the right, the rail and planks. */
	function paintQuarterdeck(buf, seed) {
		sky(buf, [
			40,
			52,
			96
		], [
			196,
			126,
			92
		], 40);
		clouds(buf, seed, 4, 22, "#e8b090");
		for (let i = 0; i < 4; i++) for (let y = 0; y < 40; y++) {
			const x = 4 + i * 3 + Math.floor(y * (.25 + i * .08));
			if (x < 16 || x > 48) buf.setPixel(x, y, "#2a1e18", .75);
		}
		for (let y = 4; y < 40; y += 5) buf.fillRect(4, y, 11, 1, "#2a1e18", .6);
		buf.fillRect(1, 0, 4, 44, "#5a3a22");
		buf.fillRect(1, 0, 1, 44, "#7a5634");
		buf.fillRect(0, 12, 6, 2, "#3a2416");
		const wx = 56, wy = 34;
		for (let a = 0; a < 16; a++) {
			const t = a / 16 * Math.PI * 2;
			buf.setPixel(Math.round(wx + Math.cos(t) * 6), Math.round(wy + Math.sin(t) * 6), "#8a5a30");
		}
		for (let a = 0; a < 8; a++) {
			const t = a / 8 * Math.PI * 2;
			for (let r = 1; r <= 8; r++) buf.setPixel(Math.round(wx + Math.cos(t) * r), Math.round(wy + Math.sin(t) * r), r > 6 ? "#c08850" : "#6a4224");
		}
		buf.fillRect(55, 33, 3, 3, "#c8a040");
		buf.fillRect(0, 40, S$1, 2, "#6a4428");
		buf.fillRect(0, 40, S$1, 1, "#8a6038");
		for (let x = 0; x < S$1; x += 4) buf.fillRect(x, 42, 2, 6, "#5a3a22");
		buf.fillRect(0, 48, S$1, 16, "#7a5634");
		for (let y = 50; y < S$1; y += 3) buf.fillRect(0, y, S$1, 1, "#5e4028");
		for (let i = 0; i < 10; i++) buf.setPixel(Math.floor(hash2(i, 5, seed) * S$1), 49 + Math.floor(hash2(i, 6, seed) * 14), "#4a3020");
		vignette(buf, .3);
	}
	/** A harbor town: houses up the hill, a lighthouse, masts at anchor, the water below. */
	function paintHarbor(buf, seed) {
		sky(buf, [
			92,
			150,
			204
		], [
			200,
			220,
			228
		], 30);
		clouds(buf, seed, 5, 18, "#ffffff");
		for (let x = 0; x < S$1; x++) {
			const h = 24 + Math.round(3 * Math.sin((x + (seed & 7)) / 7));
			buf.fillRect(x, h, 1, 34 - h, "#6a8a58");
		}
		const ROOF = [
			"#b04830",
			"#c86838",
			"#8a3a2a"
		];
		const WALL = [
			"#e8dcc0",
			"#d8c8a8",
			"#f0e8d8"
		];
		for (let i = 0; i < 9; i++) {
			const x = Math.floor(hash2(i, 1, seed) * 60);
			if (x > 18 && x < 44) continue;
			const y = 24 + Math.floor(hash2(i, 2, seed) * 6);
			buf.fillRect(x, y, 5, 4, WALL[i % 3]);
			buf.fillRect(x, y - 1, 5, 1, ROOF[i % 3]);
			buf.fillRect(x + 1, y - 2, 3, 1, ROOF[i % 3]);
			buf.setPixel(x + 2, y + 2, "#3a3a48");
		}
		buf.fillRect(3, 10, 4, 22, "#f0ece0");
		for (let y = 14; y < 32; y += 6) buf.fillRect(3, y, 4, 2, "#c83a30");
		buf.fillRect(2, 8, 6, 2, "#3a3a48");
		buf.fillRect(3, 6, 4, 2, "#f8e070");
		buf.fillRect(4, 5, 2, 1, "#3a3a48");
		waves(buf, seed, 34, "#2e5a80", "#3e74a0", "#cfe4f0");
		buf.fillRect(0, 33, S$1, 2, "#8a8070");
		for (const mx of [52, 58]) {
			buf.fillRect(mx, 6, 1, 28, "#4a3020");
			buf.fillRect(mx - 3, 12, 7, 1, "#4a3020");
			buf.fillRect(mx - 2, 20, 5, 1, "#4a3020");
		}
		vignette(buf, .25);
	}
	/** Below decks: panelled wood, a chart on the wall, a lantern glowing, a compass rose. */
	function paintChartRoom(buf, seed) {
		fill(buf, "#4a2e1c");
		for (let x = 0; x < S$1; x += 8) {
			buf.fillRect(x, 0, 1, S$1, "#3a2214");
			buf.fillRect(x + 1, 0, 1, S$1, "#5a3a24");
		}
		for (let i = 0; i < 18; i++) buf.setPixel(Math.floor(hash2(i, 3, seed) * S$1), Math.floor(hash2(i, 4, seed) * S$1), "#3e2618");
		buf.fillRect(8, 2, 48, 13, "#e0cc98");
		buf.fillRect(8, 2, 48, 1, "#f0e0b0");
		buf.fillRect(8, 14, 48, 1, "#a88c5c");
		for (let x = 10; x < 54; x++) {
			const y = 8 + Math.round(3 * Math.sin((x + seed % 13) / 4) * hash2(x >> 3, 1, seed));
			buf.setPixel(x, y, "#6a5030");
			if (hash2(x, 2, seed) > .5) buf.setPixel(x, y + 1, "#8aa070");
		}
		for (let x = 14; x < 50; x += 3) buf.setPixel(x, 12 - (x >> 2) % 2, "#a83a2a");
		buf.fillRect(10, 2, 1, 1, "#8a2a20");
		buf.fillRect(53, 2, 1, 1, "#8a2a20");
		const cx = 7, cy = 34;
		for (let r = -5; r <= 5; r++) {
			buf.setPixel(cx + r, cy, "#c8a040");
			buf.setPixel(cx, cy + r, "#c8a040");
		}
		buf.setPixel(cx, 28, "#e8d070");
		buf.fillRect(6, 33, 3, 3, "#e8d070");
		for (let y = 20; y < 50; y++) for (let x = 44; x < S$1; x++) {
			const d = Math.hypot(x - 57, y - 32);
			if (d < 14) buf.setPixel(x, y, "#ffb850", Math.max(0, .28 - d * .02));
		}
		buf.fillRect(55, 26, 5, 1, "#2a2a30");
		buf.fillRect(55, 27, 5, 8, "#2a2a30");
		buf.fillRect(56, 28, 3, 6, "#ffd070");
		buf.fillRect(57, 24, 1, 2, "#2a2a30");
		vignette(buf, .4);
	}
	/** Nothing but sea: a wide sky, the horizon, the swell, a sail far off, gulls. */
	function paintOpenSea(buf, seed) {
		sky(buf, [
			70,
			120,
			186
		], [
			176,
			206,
			226
		], 34);
		clouds(buf, seed, 6, 26, "#f4f6f8");
		waves(buf, seed, 34, "#1e4a72", "#2c6290", "#e0eef6");
		buf.fillRect(0, 34, S$1, 1, "#4a7aa0");
		const sx = 4 + Math.floor(hash2(1, 1, seed) * 8);
		buf.fillRect(sx, 30, 1, 4, "#3a2a20");
		buf.fillRect(sx + 1, 29, 3, 4, "#f0ece0");
		buf.fillRect(sx - 1, 33, 6, 1, "#3a2a20");
		for (let i = 0; i < 3; i++) {
			const gx = 40 + Math.floor(hash2(i, 7, seed) * 20);
			const gy = 4 + Math.floor(hash2(i, 8, seed) * 10);
			buf.setPixel(gx, gy, "#303848");
			buf.setPixel(gx + 1, gy - 1, "#303848");
			buf.setPixel(gx - 1, gy - 1, "#303848");
		}
		vignette(buf, .2);
	}
	/** The sea scenes by name, for a config's `scenes` and for the named-scene lookup. */
	var SEA_SCENES = {
		quarterdeck: paintQuarterdeck,
		harbor: paintHarbor,
		chart_room: paintChartRoom,
		open_sea: paintOpenSea
	};
	// src/config/sea.ts
	/**
	* The sea look: admirals, privateers, merchants, governors and corsairs on
	* quarterdecks, in harbors, in the chart room and out on the open sea. The
	* faces (skin, hair, eyes, shapes) are the space pools; jobs, clothes, hats,
	* scenes, colours, factions and names are the sea's own.
	*
	*   import { setAvatarConfig, SEA_CONFIG } from 'avatar-gen';
	*   setAvatarConfig(SEA_CONFIG);   // once, before drawing
	*
	* A page that keeps another look can still draw one sea person: the sea hats,
	* garments, colours and scenes are all drawn when passed by name, e.g.
	* `{ headwear: 'admiral_hat', clothing: 'frock_coat', clothingColor: 'sea_navy', backgroundType: 'quarterdeck' }`.
	*/
	var SEA_CONFIG = extendAvatarConfig(SPACE_CONFIG, {
		name: "Sea",
		headwear: [
			"none",
			"kerchief",
			"bandana",
			"tricorn",
			"captain_cap",
			"bicorne"
		],
		accessories: [
			"none",
			"earring",
			"eyepatch",
			"monocle",
			"necklace",
			"cigar"
		],
		headCoverings: {
			male: ["turban"],
			female: ["hijab", "turban"],
			androgynous: ["turban", "kerchief"]
		},
		civilian: {
			garments: [
				"sailor_stripes",
				"buttonup",
				"vest",
				"sweater",
				"coat"
			],
			colorways: [
				"sea_stripe",
				"sea_sailcloth",
				"sea_teal",
				"civilian_blue"
			],
			backgrounds: [
				"harbor",
				"open_sea",
				"harbor",
				"gradient"
			],
			wearsHeadwear: true,
			wearsAccessories: true
		},
		jobs: {
			admiral: {
				garments: [
					"frock_coat",
					"frock_coat",
					"uniform"
				],
				colorway: "sea_admiralty",
				colorways: ["sea_navy", "sea_ivory"],
				backgrounds: ["quarterdeck", "chart_room"],
				headwear: [
					"admiral_hat",
					"bicorne",
					"admiral_hat",
					"none"
				],
				facialHair: [
					"mutton_chops",
					"none",
					"full_beard",
					"mustache",
					"handlebar"
				],
				accessories: [
					"none",
					"monocle",
					"none",
					"scar"
				]
			},
			privateer: {
				garments: [
					"frock_coat",
					"coat",
					"corsair_vest"
				],
				colorway: "sea_navy",
				colorways: ["sea_teal", "sea_tar"],
				backgrounds: [
					"quarterdeck",
					"open_sea",
					"harbor"
				],
				headwear: [
					"tricorn",
					"bicorne",
					"kerchief",
					"none"
				],
				facialHair: [
					"stubble",
					"goatee",
					"van_dyke",
					"none",
					"full_beard"
				],
				accessories: [
					"earring",
					"none",
					"scar",
					"eyepatch"
				]
			},
			merchant: {
				garments: [
					"vest",
					"buttonup",
					"coat"
				],
				colorway: "sea_sailcloth",
				colorways: ["civilian_brown", "sea_teal"],
				backgrounds: ["harbor", "chart_room"],
				headwear: [
					"captain_cap",
					"bowler",
					"none",
					"top_hat"
				],
				facialHair: [
					"mustache",
					"none",
					"goatee",
					"handlebar"
				],
				accessories: [
					"glasses",
					"none",
					"monocle",
					"necklace"
				]
			},
			governor: {
				garments: [
					"governor_coat",
					"governor_coat",
					"frock_coat"
				],
				colorway: "sea_crimson",
				colorways: ["sea_plum", "sea_ivory"],
				backgrounds: ["chart_room", "harbor"],
				headwear: [
					"none",
					"bicorne",
					"top_hat",
					"none"
				],
				facialHair: [
					"none",
					"mutton_chops",
					"van_dyke",
					"mustache"
				],
				accessories: [
					"none",
					"monocle",
					"necklace"
				]
			},
			corsair: {
				garments: [
					"corsair_vest",
					"corsair_vest",
					"sailor_stripes"
				],
				colorway: "sea_tar",
				colorways: ["sea_plum", "pirate_red"],
				backgrounds: [
					"open_sea",
					"quarterdeck",
					"harbor"
				],
				headwear: [
					"kerchief",
					"tricorn",
					"bandana",
					"none"
				],
				facialHair: [
					"full_beard",
					"stubble",
					"goatee",
					"mutton_chops",
					"handlebar"
				],
				accessories: [
					"eyepatch",
					"earring",
					"cigar",
					"scar",
					"none"
				]
			}
		},
		factions: {
			navy: {
				label: "the Navy",
				jewels: ["#d8b048"],
				nights: ["#0a1430"],
				mark: "rank",
				colorways: ["sea_navy", "sea_admiralty"]
			},
			company: {
				label: "the Company",
				jewels: ["#e8d8a0"],
				nights: ["#2a2010"],
				mark: "medallion",
				colorways: ["sea_sailcloth"]
			},
			brethren: {
				label: "the Brethren",
				jewels: ["#c83a30"],
				nights: ["#200a0a"],
				mark: "sash",
				colorways: ["sea_tar", "sea_plum"]
			},
			islanders: {
				label: "the Islanders",
				jewels: ["#58c8a0"],
				nights: ["#0c2a24"],
				mark: "leaf",
				colorways: ["sea_teal"]
			}
		},
		scenes: { ...SEA_SCENES },
		sceneLabels: {
			quarterdeck: "Quarterdeck",
			harbor: "Harbor",
			chart_room: "Chart room",
			open_sea: "Open sea"
		},
		palettes: { clothing: { ...SEA_PALETTES } },
		colorways: [
			...SEA_COLORWAYS,
			{
				value: "pirate_red",
				label: "Corsair Red"
			},
			{
				value: "civilian_blue",
				label: "Harbor Blue"
			}
		],
		names: {
			male: [
				"Edric",
				"Tobias",
				"Cassius",
				"Ansel",
				"Barnaby",
				"Rafe",
				"Silas",
				"Corin",
				"Hale",
				"Jory"
			],
			female: [
				"Isolde",
				"Marisol",
				"Brenna",
				"Liesel",
				"Coral",
				"Ondine",
				"Talia",
				"Morwen",
				"Sabine",
				"Nell"
			],
			last: [
				"Halyard",
				"Stormvale",
				"Blackwater",
				"Fairwind",
				"Larkspur",
				"Tidewell",
				"Grey",
				"Mainbrace",
				"Saltash",
				"Corwen"
			]
		}
	});
	// src/factions/factions.ts
	/**
	* Factions (creeds): ink colours that trim an avatar's clothing, bust and
	* portrait backdrop, plus the mark shape each one stamps. The roster comes
	* from the active AvatarConfig (`factions`); space has settlers, corp,
	* pirates, cult, nomads and independent: the six of the shared list
	* (src/universe/universe.mjs), under the same ids. A name the list knows a
	* faction by ("merc", "mercenaries") is taken wherever a faction key is.
	*/
	/** Space ink table (SPACE_CONFIG). The active one is getAvatarConfig().factions. */
	var FACTION_INK = Object.fromEntries(Object.entries(SPACE_CONFIG.factions).map(([k, f]) => [k, {
		jewels: f.jewels,
		nights: f.nights
	}]));
	/** Space roster (SPACE_CONFIG). The active one is factionNames(). */
	var FACTION_ARCHETYPES = Object.keys(SPACE_CONFIG.factions);
	var FALLBACK = {
		jewels: ["#7a8490"],
		nights: ["#14161a"],
		mark: "patch"
	};
	function own$1(rec, key) {
		return Object.prototype.hasOwnProperty.call(rec, key) ? rec[key] : void 0;
	}
	/**
	* The active config's key for a faction key. A key the config has is itself;
	* another name the shared list knows a faction by ("merc" and "mercenaries"
	* are independent) gives that faction when the config has it. Anything else
	* comes back as it was.
	*/
	function factionKey(archetype) {
		const factions = getAvatarConfig().factions;
		if (own$1(factions, archetype)) return archetype;
		const id = factionId(archetype);
		return id && own$1(factions, id) ? id : archetype;
	}
	/** The active config's faction, a plain grey patch when it has no such faction. */
	function factionLook(archetype) {
		return own$1(getAvatarConfig().factions, factionKey(archetype)) ?? FALLBACK;
	}
	/** Faction keys of the active config, in order. */
	function factionNames() {
		return Object.keys(getAvatarConfig().factions);
	}
	function factionMark(archetype) {
		return factionLook(archetype).mark;
	}
	function factionJewel(archetype, shade = 0) {
		const ink = factionLook(archetype);
		return ink.jewels[Math.min(shade, ink.jewels.length - 1)];
	}
	function factionNight(archetype, shade = 0) {
		const ink = factionLook(archetype);
		return ink.nights[Math.min(shade, ink.nights.length - 1)];
	}
	/** Seed-stable creed pick, no RNG stream (identity goldens stay put). Undefined when the config has none. */
	function factionFromSeed(seed) {
		const names = factionNames();
		if (!names.length) return void 0;
		let n = Math.imul(seed | 0, 374761393) ^ (seed | 0) >>> 13;
		n = Math.imul(n ^ n >>> 16, 1274126177);
		return names[(n >>> 0) % names.length];
	}
	function isFactionArchetype(s) {
		return !!s && !!own$1(getAvatarConfig().factions, factionKey(s));
	}
	/** The faction whose `colorways` include this clothing palette key (job colorways stay untagged). */
	function factionFromColorway(key) {
		if (!key) return void 0;
		for (const [name, f] of Object.entries(getAvatarConfig().factions)) if (f.colorways?.includes(key)) return name;
	}
	/** Clothing palette key dyed in a faction's colours (shade 1 = its second colorway, when it has one). */
	function factionColorwayKey(archetype, shade = 0) {
		const ways = factionLook(archetype).colorways;
		if (!ways?.length) return `faction_${factionKey(archetype)}`;
		return ways[Math.min(shade, ways.length - 1)];
	}
	// src/identity/slots.ts
	/**
	* Editor helpers brought back from Scrapship's pilot editor. They sit over the identity
	* and add no new identity field: resolveIdentity still takes `accessories` and the two head stretches.
	*
	* - Eyewear and an extra: the identity carries one accessories list; an editor offers one thing on the eyes and one
	*   other thing. Setting one keeps what the seed rolled of the other kind.
	* - Width and length: the head's two stretches by name (narrow, normal, wide; short, normal, long).
	* - A face from a name: someone with no face of their own looks the same wherever their name shows.
	*/
	/** Accessories that sit on the eyes (only one at a time). */
	var EYEWEAR = [
		"glasses",
		"shades",
		"visor",
		"goggles",
		"monocle",
		"eyepatch",
		"eyepatch_right"
	];
	var isEye = (a) => EYEWEAR.includes(a);
	/** What is on the eyes ('none' when nothing). */
	var eyewearOf = (accessories = []) => accessories.find(isEye) ?? "none";
	/** The one other accessory an editor shows ('none' when nothing). */
	var extraOf = (accessories = []) => accessories.find((a) => !isEye(a) && a !== "none") ?? "none";
	/**
	* The accessories list with the eyewear and/or the extra set (undefined leaves that kind as rolled; 'none' takes it
	* off). The rest of the rolled list stays, eyewear first.
	*/
	function withAccessories(rolled = [], set) {
		const acc = rolled.filter((a) => a !== "none");
		const eye = set.eyewear != null ? [set.eyewear] : acc.filter(isEye);
		const rest = set.extra != null ? [set.extra] : acc.filter((a) => !isEye(a));
		return eye.concat(rest).filter((a) => a !== "none");
	}
	/** The head's width stretch by name (resolveIdentity's faceWidthJitter, -0.05..0.05). */
	var FACE_WIDTHS = {
		narrow: -.05,
		normal: 0,
		wide: .05
	};
	/** The head's length stretch by name (faceHeightJitter, -0.03..0.03). */
	var FACE_LENGTHS = {
		short: -.03,
		normal: 0,
		long: .03
	};
	var third = (v, end, names) => !Number.isFinite(v) ? names[1] : v < -end / 3 ? names[0] : v > end / 3 ? names[2] : names[1];
	/** A rolled width stretch as its name: the outer thirds of the range are narrow and wide. */
	var widthName = (jitter) => third(jitter, .05, [
		"narrow",
		"normal",
		"wide"
	]);
	/** A rolled length stretch as its name. */
	var lengthName = (jitter) => third(jitter, .03, [
		"short",
		"normal",
		"long"
	]);
	/**
	* A seed from a name (32-bit FNV-1a over the name trimmed and in capitals, so "Ada " and "ADA" are one person).
	* The same hash Scrapship uses, so a name gives the same face in both.
	*/
	function seedFromName(name) {
		let h = 2166136261;
		for (const ch of String(name ?? "").trim().toUpperCase()) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
		return h >>> 0;
	}
	// src/identity/AvatarIdentity.ts
	/**
	* AvatarIdentity — one person, every renderer.
	*
	* PURE domain code (no React/Phaser/DOM/localStorage/Date.now/Math.random).
	*
	* `resolveIdentity(seed, overrides?)` is the ONLY way an appearance is
	* rolled anywhere in the game. It IS the old
	* `CharacterPortraitGenerator.deriveAppearance` moved out of the generator:
	* the RNG consumption order is preserved VERBATIM (so every existing
	* seed-derived face stays stable), with the new rolls (clothingColor)
	* APPENDED at the end of the sequence. The existing "always consume, then
	* override" pattern is kept — overriding any one field never shifts another.
	*
	* Two thin adapters — `portraitParamsOf` and `walkerAppearanceOf` — are the
	* ONLY field-mapping code between an identity and the two renderers.
	* `applyGearVisual` merges equipped suit/head/accessory item visuals over a
	* base identity.
	*/
	var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
	/** Strip a resolved identity down to its storable core (specs, saves). */
	function toStoredIdentity(id) {
		const base = {
			job: id.job,
			gender: id.gender,
			skinTone: id.skinTone,
			hairStyle: id.hairStyle,
			hairColor: id.hairColor,
			facialHair: id.facialHair,
			eyeColor: id.eyeColor,
			headwear: id.headwear,
			clothing: id.clothing,
			clothingColor: id.clothingColor
		};
		if (id.factionArchetype) base.factionArchetype = id.factionArchetype;
		if ("detail" in id && id.detail) {
			base.faceShape = id.detail.faceShape;
			base.hasScar = id.detail.hasScar;
			base.eyeShape = id.detail.eyeShape;
			base.age = id.detail.age;
			base.skinMark = id.detail.skinMark;
		} else if ("faceShape" in id && id.faceShape) {
			base.faceShape = id.faceShape;
			if (id.hasScar !== void 0) base.hasScar = id.hasScar;
		}
		return base;
	}
	/** Eye shape weights when a config does not set `eyeShapes`. */
	var DEFAULT_EYE_SHAPES = {
		round: 4,
		almond: 2,
		large: 1.5,
		narrow: 1.5,
		small: 1
	};
	function pickWeighted(weights, rngValue) {
		const entries = Object.entries(weights);
		const total = entries.reduce((sum, [, w]) => sum + w, 0);
		let cumulative = 0;
		const target = rngValue * total;
		for (const [key, weight] of entries) {
			cumulative += weight;
			if (target <= cumulative) return key;
		}
		return entries[0][0];
	}
	/** Cumulative pick with strict `<` (space: < 0.45 male, < 0.9 female, else androgynous). */
	function pickGender(weights, r) {
		const entries = Object.entries(weights);
		const total = entries.reduce((sum, [, w]) => sum + w, 0);
		let cumulative = 0;
		for (const [key, weight] of entries) {
			cumulative += weight;
			if (r * total < cumulative) return key;
		}
		return entries[entries.length - 1][0];
	}
	/**
	* Resolve a person from a seed. Explicit beats seed: overrides always win;
	* the seed fills what isn't stored. RNG draws happen in the exact order (and
	* with the exact conditionality) of the old deriveAppearance — see the
	* numbered comments. New rolls are appended at the very end.
	*/
	function resolveIdentity(seed, overrides = {}) {
		const cfg = getAvatarConfig();
		const rng = new SeededRNG(seed);
		const side = new SeededRNG(seed ^ 1369948382 || 1);
		const sHair = side.random(), sHairPick = side.random();
		const sColor = side.random(), sColorPick = side.random();
		const sGlasses = side.random();
		const sCover = side.random(), sCoverPick = side.random();
		const sHat = side.random(), sHatPick = side.random();
		const sAge = side.random();
		const sMark = side.random();
		const sFaction = side.random();
		const pickAt = (pool, r) => pool[Math.min(pool.length - 1, Math.floor(r * pool.length))];
		let sideHair = "";
		const job = overrides.job ?? "";
		const jobLook = job && Object.prototype.hasOwnProperty.call(cfg.jobs, job) ? cfg.jobs[job] : void 0;
		const jobCfg = jobFacePools(jobLook);
		const derivedGender = pickGender(cfg.genders, rng.random());
		const gender = overrides.gender || derivedGender;
		const derivedFaceShape = rng.pick(cfg.faceShapes);
		const faceShape = overrides.faceShape || derivedFaceShape;
		const derivedWidthJitter = rng.range(-.05, .05);
		const derivedHeightJitter = rng.range(-.03, .03);
		const faceWidthJitter = Number.isFinite(overrides.faceWidthJitter) ? clamp(overrides.faceWidthJitter, -.05, .05) : derivedWidthJitter;
		const faceHeightJitter = Number.isFinite(overrides.faceHeightJitter) ? clamp(overrides.faceHeightJitter, -.03, .03) : derivedHeightJitter;
		const derivedSkinTone = pickWeighted(cfg.skinTones, rng.random());
		const skinTone = overrides.skinTone || derivedSkinTone;
		const derivedHairColor = pickWeighted(cfg.hairColors, rng.random());
		const hairColor = overrides.hairColor || derivedHairColor;
		const derivedEyeColor = pickWeighted(cfg.eyeColors, rng.random());
		const eyeColor = overrides.eyeColor || derivedEyeColor;
		const hairPool = cfg.hairStyles[derivedGender] ?? Object.values(cfg.hairStyles)[0] ?? [];
		const derivedHairStyle = rng.pick(hairPool) || "short";
		const extraHair = cfg.hairStylesExtra?.[derivedGender] ?? [];
		if (extraHair.length && sHair < extraHair.length / (hairPool.length + extraHair.length)) sideHair = pickAt(extraHair, sHairPick) ?? "";
		const hairStyle = overrides.hairStyle || sideHair || derivedHairStyle;
		const facialHairPool = cfg.facialHair[derivedGender] ?? Object.values(cfg.facialHair)[0] ?? [];
		const derivedFacialHair = rng.pick(facialHairPool) || "none";
		const jobFacialHair = jobCfg ? new SeededRNG(seed ^ 1779129981 || 1).pick(jobCfg.facialHair ?? facialHairPool) ?? null : null;
		let facialHair = "none";
		if (overrides.facialHair) facialHair = overrides.facialHair;
		else if (gender !== "female") facialHair = jobFacialHair ?? derivedFacialHair;
		const derivedNose = rng.pick(cfg.noses) || "normal";
		const noseType = overrides.noseType || derivedNose;
		const headwearChance = rng.chance(cfg.chances.headwear);
		const derivedHeadwear = rng.pick(jobCfg ? jobCfg.headwear ?? cfg.headwear : cfg.headwear) || "none";
		let headwear = "none";
		if (overrides.headwear) headwear = overrides.headwear;
		else {
			if ((jobCfg || cfg.civilian.wearsHeadwear) && headwearChance) headwear = derivedHeadwear;
			const coverings = cfg.headCoverings?.[gender] ?? [];
			if (headwear === "none" && coverings.length && sCover < (cfg.chances.headCovering ?? 0)) headwear = pickAt(coverings, sCoverPick) ?? "none";
			const hats = cfg.headwear.filter((h) => h !== "none");
			if (headwear === "none" && !jobLook && hats.length && sHat < (cfg.chances.civilianHat ?? 0)) headwear = pickAt(hats, sHatPick) ?? "none";
		}
		const garmentPool = jobLook ? jobLook.garments : cfg.civilian.garments;
		const derivedClothing = rng.pick(garmentPool) || "casual";
		const clothing = overrides.clothing || derivedClothing;
		const hasEarring = rng.chance(cfg.chances.earring);
		const derivedScar = rng.chance(cfg.chances.scar);
		const hasScar = overrides.hasScar !== void 0 ? overrides.hasScar : derivedScar;
		const jobAccessory = rng.pick(jobCfg ? jobCfg.accessories ?? cfg.accessories : cfg.accessories);
		let accessories;
		if (overrides.accessories !== void 0) accessories = [...overrides.accessories];
		else {
			accessories = [];
			if ((jobCfg || cfg.civilian.wearsAccessories) && jobAccessory && jobAccessory !== "none") accessories.push(jobAccessory);
			if (hasEarring && !accessories.includes("earring")) accessories.push("earring");
			if (sGlasses < (cfg.chances.glasses ?? 0) && !accessories.some((a) => EYEWEAR.includes(a))) accessories.push("glasses");
		}
		const scarSide = rng.chance(.5) ? "left" : "right";
		const civilianColorway = rng.pick(cfg.civilian.colorways) || "neutral";
		const jobColorway = jobLook && jobLook.colorways?.length && sColor >= .5 ? pickAt(jobLook.colorways, sColorPick) ?? jobLook.colorway : jobLook?.colorway;
		const arch = overrides.factionArchetype && factionKey(overrides.factionArchetype);
		const factionWays = arch && Object.prototype.hasOwnProperty.call(cfg.factions, arch) ? cfg.factions[arch].colorways ?? [] : [];
		const factionColorway = factionWays.length ? pickAt(factionWays, sFaction) : void 0;
		const clothingColor = overrides.clothingColor || factionColorway || (jobLook ? jobColorway : civilianColorway);
		const age = overrides.age || (cfg.ages ? pickWeighted(cfg.ages, sAge) : "adult");
		const skinMark = overrides.skinMark || (cfg.skinMarks ? pickWeighted(cfg.skinMarks, sMark) : "none");
		const derivedEyeShape = pickWeighted(cfg.eyeShapes ?? DEFAULT_EYE_SHAPES, new SeededRNG(seed ^ 49734321 || 1).random());
		const eyeShape = overrides.eyeShape || derivedEyeShape;
		return {
			seed,
			job,
			gender,
			skinTone,
			hairStyle,
			hairColor,
			facialHair,
			eyeColor,
			headwear,
			clothing,
			clothingColor,
			accessories,
			...overrides.factionArchetype ? { factionArchetype: overrides.factionArchetype } : {},
			detail: {
				noseType,
				faceShape,
				faceWidthJitter,
				faceHeightJitter,
				hasScar,
				scarSide,
				eyeShape,
				age,
				skinMark
			}
		};
	}
	function walkerAppearanceOf(id) {
		return {
			gender: id.gender,
			skinTone: id.skinTone,
			hairStyle: id.hairStyle,
			hairColor: id.hairColor,
			facialHair: id.facialHair,
			headwear: id.headwear,
			clothing: id.clothing,
			clothingColor: id.clothingColor,
			accessories: [...id.accessories],
			...id.factionArchetype ? { factionArchetype: id.factionArchetype } : {}
		};
	}
	/** The detail pins a portrait carries, so an overridden nose or head stretch reaches the drawing. */
	function detailParams(d) {
		return {
			faceShape: d.faceShape,
			eyeShape: d.eyeShape,
			age: d.age,
			skinMark: d.skinMark,
			noseType: d.noseType,
			faceWidthJitter: d.faceWidthJitter,
			faceHeightJitter: d.faceHeightJitter
		};
	}
	/**
	* The portrait-params shape of an identity. Every canonical field is passed
	* explicitly, so the generator's resolver call re-derives ONLY the detail
	* fields (from the same seed → identical) — nothing visible re-rolls.
	* The field mapping is asserted by AV5.
	*/
	function portraitParamsOf(id) {
		return {
			seed: id.seed,
			job: id.job || void 0,
			gender: id.gender,
			skinTone: id.skinTone,
			hairStyle: id.hairStyle,
			hairColor: id.hairColor,
			facialHair: id.facialHair,
			eyeColor: id.eyeColor,
			headwear: id.headwear,
			clothing: id.clothing,
			clothingColor: id.clothingColor,
			accessories: [...id.accessories],
			..."detail" in id ? detailParams(id.detail) : {},
			...id.factionArchetype ? { factionArchetype: id.factionArchetype } : {}
		};
	}
	/**
	* Merge equipped gear visuals over a base identity:
	* - suit equipped → clothing (+clothingColor when the instance has one)
	* - head equipped → headwear (empty slot → the base/creator pick stands)
	* - accessory equipped → appended to accessories
	* Unequip → pass fewer visuals → the base look returns (round-trips, AV6).
	*/
	function applyGearVisual(base, gear) {
		const out = {
			...base,
			accessories: [...base.accessories],
			detail: { ...base.detail }
		};
		if (gear.suit) {
			out.clothing = gear.suit.garment;
			if (gear.suit.colorway) out.clothingColor = gear.suit.colorway;
		}
		if (gear.head) out.headwear = gear.head;
		if (gear.accessory && !out.accessories.includes(gear.accessory)) out.accessories.push(gear.accessory);
		return out;
	}
	// src/identity/identityPools.ts
	/**
	* identityPools: the old named exports for the roll pools, kept so existing
	* imports keep working. They are SPACE_CONFIG's values (config/space.ts),
	* NOT the active config: after setAvatarConfig() read getAvatarConfig().
	*
	* To change what a face can be, edit config/space.ts (or pass your own
	* config); nothing here needs touching.
	*
	* What does live here is painter-side: GARMENT_FAMILY, the garments the bust
	* and walker know how to draw and the silhouette each one uses.
	*/
	var S = SPACE_CONFIG;
	var SKIN_TONE_WEIGHTS = S.skinTones;
	var HAIR_COLOR_WEIGHTS = S.hairColors;
	var EYE_COLOR_WEIGHTS = S.eyeColors;
	var FACE_SHAPE_KEYS = S.faceShapes;
	var GENDER_HAIR_POOLS = S.hairStyles;
	var GENDER_FACIAL_HAIR_POOLS = S.facialHair;
	var NOSE_TYPES = S.noses;
	var DEFAULT_HAT_POOL = S.headwear;
	var DEFAULT_ACCESSORY_POOL = S.accessories;
	var HEADWEAR_CHANCE = S.chances.headwear;
	var EARRING_CHANCE = S.chances.earring;
	var SCAR_CHANCE = S.chances.scar;
	var facePooled = Object.entries(S.jobs).filter(([, j]) => j.headwear || j.facialHair || j.accessories);
	/** Space jobs that roll their own face (the 8 legacy NPC jobs). */
	var JOB_APPEARANCE = Object.fromEntries(facePooled.map(([k, j]) => [k, {
		hatPool: j.headwear ?? S.headwear,
		facialHairPool: j.facialHair ?? [],
		accessoryPool: j.accessories ?? S.accessories,
		signatureGarments: j.garments,
		colorway: j.colorway
	}]));
	/** Space jobs with a signature outfit but the civilian face ('pilot'). */
	var EXTRA_SIGNATURES = Object.fromEntries(Object.entries(S.jobs).filter(([k]) => !(k in JOB_APPEARANCE)).map(([k, j]) => [k, {
		signatureGarments: j.garments,
		colorway: j.colorway
	}]));
	var CIVILIAN_GARMENTS = S.civilian.garments;
	var CIVILIAN_COLORWAYS = S.civilian.colorways;
	/** Signature garments + colorway of a job in the ACTIVE config (null = civilian). */
	function signatureFor(job) {
		const j = job ? getAvatarConfig().jobs[job] : void 0;
		return j ? {
			signatureGarments: j.garments,
			colorway: j.colorway
		} : null;
	}
	var COLORWAYS = S.colorways.map((o) => ({
		key: o.value,
		label: o.label
	}));
	var COLORWAY_KEYS = COLORWAYS.map((c) => c.key);
	/** Display name of a colorway in the ACTIVE config (the key when it has none). */
	function colorwayLabel(key) {
		return getAvatarConfig().colorways.find((c) => c.value === key)?.label ?? key;
	}
	/**
	* Legacy garment token normalization: the pre-overhaul store default was
	* 'flight_suit' (never a real ClothingType — it silently rendered as
	* 'casual'). Old saves and option lists normalize through here.
	*/
	function normalizeGarment(token) {
		if (token === "flight_suit") return "flightsuit";
		return ALL_GARMENTS.includes(token) ? token : "casual";
	}
	// src/identity/options.ts
	/**
	* The labelled option lists for an avatar editor (skin, hair colour, eye
	* colour), as SPACE_CONFIG has them. They live in the config now
	* (`options`); attributeChoices() gives every editor list for any config.
	*/
	var SKIN_OPTIONS = SPACE_CONFIG.options.skin;
	var HAIR_COLOR_OPTIONS = SPACE_CONFIG.options.hairColor;
	var EYE_COLOR_OPTIONS = SPACE_CONFIG.options.eyeColor;
	// src/factions/factionDress.ts
	function blob(plot, x, y, w, h, color) {
		for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, color);
	}
	/**
	* Walker side/front chest. `ox,oy` is the torso front (side: ~11,14+bob).
	* Paints a filled piece that reads at 4× — plate, sash, diamond, not a wire.
	*/
	function dressWalkerCreed(plot, arch, ox, oy) {
		const jewel = factionJewel(arch);
		const dark = factionNight(arch);
		switch (factionMark(arch)) {
			case "leaf":
				plot(ox, oy, jewel);
				plot(ox - 1, oy + 1, jewel);
				plot(ox, oy + 1, jewel);
				plot(ox, oy + 2, dark);
				break;
			case "rank":
				blob(plot, ox - 3, oy - 2, 2, 1, jewel);
				blob(plot, ox - 1, oy, 2, 2, jewel);
				plot(ox, oy + 1, dark);
				break;
			case "sash":
				for (let i = 0; i < 5; i++) plot(ox - 2 + i, oy - 1 + i, jewel);
				plot(ox + 2, oy + 3, dark);
				break;
			case "medallion":
				plot(ox, oy - 1, jewel);
				blob(plot, ox - 1, oy, 3, 1, jewel);
				plot(ox, oy + 1, jewel);
				plot(ox, oy, dark);
				break;
			case "wrap":
				blob(plot, ox - 2, oy + 1, 5, 1, jewel);
				plot(ox, oy + 1, dark);
				break;
			default:
				blob(plot, ox - 1, oy, 2, 2, jewel);
				plot(ox, oy, dark);
		}
	}
	/** Portrait bust — bigger versions of the same pieces (64×64 chest). */
	function dressBustCreed(plot, arch, cx, cy) {
		const jewel = factionJewel(arch);
		const dark = factionNight(arch);
		switch (factionMark(arch)) {
			case "leaf":
				blob(plot, cx - 3, cy - 2, 7, 6, jewel);
				blob(plot, cx - 4, cy - 1, 9, 4, jewel);
				blob(plot, cx - 2, cy + 3, 5, 1, dark);
				plot(cx, cy - 2, dark);
				plot(cx - 1, cy - 1, dark);
				plot(cx + 1, cy - 1, dark);
				stampShoulders(plot, jewel, cx, cy - 9);
				break;
			case "rank":
				blob(plot, cx - 16, cy - 10, 5, 3, jewel);
				blob(plot, cx + 12, cy - 10, 5, 3, jewel);
				blob(plot, cx - 4, cy - 1, 9, 5, jewel);
				blob(plot, cx - 3, cy, 7, 3, dark);
				blob(plot, cx - 2, cy + 1, 5, 1, jewel);
				break;
			case "sash":
				for (let i = 0; i < 9; i++) blob(plot, cx - 4 + i, cy - 3 + i, 3, 2, jewel);
				blob(plot, cx + 2, cy + 3, 4, 3, dark);
				stampShoulders(plot, jewel, cx, cy - 9);
				break;
			case "medallion":
				blob(plot, cx - 1, cy - 4, 3, 9, jewel);
				blob(plot, cx - 4, cy - 1, 9, 3, jewel);
				blob(plot, cx - 2, cy - 2, 5, 5, jewel);
				blob(plot, cx - 1, cy - 1, 3, 3, dark);
				plot(cx, cy, jewel);
				break;
			case "wrap":
				blob(plot, cx - 8, cy + 1, 17, 3, jewel);
				blob(plot, cx - 2, cy + 1, 5, 3, dark);
				blob(plot, cx - 1, cy + 2, 3, 1, jewel);
				stampShoulders(plot, jewel, cx, cy - 9);
				break;
			default:
				blob(plot, cx - 3, cy - 2, 7, 5, jewel);
				blob(plot, cx - 2, cy - 1, 5, 3, dark);
				blob(plot, cx - 1, cy, 3, 1, jewel);
		}
	}
	function stampShoulders(plot, jewel, cx, sy) {
		blob(plot, cx - 16, sy, 4, 2, jewel);
		blob(plot, cx + 13, sy, 4, 2, jewel);
	}
	/**
	* 24×N item-icon creed. `mark` is the walker pip (wearables only).
	* Everything else gets just the jewel corner — a hint, not a smear.
	*/
	function dressIconCreed(ctx, arch, w, h, opts = {}) {
		const jewel = factionJewel(arch);
		const dark = factionNight(arch);
		if (opts.mark) {
			const plot = (x, y, color) => {
				if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return;
				ctx.fillStyle = color;
				ctx.fillRect(x, y, 1, 1);
			};
			dressWalkerCreed(plot, arch, Math.floor(w / 2), Math.max(4, Math.floor(h * .42)));
		}
		ctx.fillStyle = jewel;
		ctx.fillRect(1, 1, 3, 2);
		ctx.fillStyle = dark;
		ctx.fillRect(2, 1, 1, 1);
	}
	/** Night wash + filled corner banners (not 1px ticks). */
	function dressFactionBackdrop(buf, arch, seed) {
		const jewel = factionJewel(arch);
		const night = factionNight(arch);
		for (let y = 0; y < 16; y++) buf.fillRect(0, y, 64, 1, night, .32);
		for (let y = 0; y < 56; y++) {
			buf.fillRect(0, y, 8, 1, night, .26);
			buf.fillRect(56, y, 8, 1, night, .26);
		}
		switch (factionMark(arch)) {
			case "leaf":
				buf.fillRect(1, 2, 6, 10, jewel, .55);
				buf.fillRect(57, 2, 6, 10, jewel, .55);
				buf.fillRect(2, 5, 4, 4, night, .4);
				buf.fillRect(58, 5, 4, 4, night, .4);
				break;
			case "rank":
				buf.fillRect(1, 1, 7, 4, jewel, .6);
				buf.fillRect(56, 1, 7, 4, jewel, .6);
				buf.fillRect(2, 6, 5, 8, jewel, .35);
				buf.fillRect(57, 6, 5, 8, jewel, .35);
				break;
			case "sash":
				for (let i = 0; i < 5; i++) {
					buf.fillRect(1 + i, 2 + i, 3, 2, jewel, .55);
					buf.fillRect(60 - i, 2 + i, 3, 2, jewel, .55);
				}
				buf.fillRect(2 + (seed & 3), 8, 3, 3, "#000000", .5);
				break;
			case "medallion":
				buf.fillRect(2, 3, 5, 5, jewel, .55);
				buf.fillRect(57, 3, 5, 5, jewel, .55);
				buf.fillRect(4, 5, 1, 1, night);
				buf.fillRect(59, 5, 1, 1, night);
				buf.fillRect(30, 2, 4, 4, jewel, .4);
				break;
			case "wrap":
				buf.fillRect(0, 3, 64, 3, jewel, .35);
				buf.fillRect(22, 3, 8, 3, night, .4);
				break;
			default:
				buf.fillRect(2, 2, 5, 4, jewel, .45);
				buf.fillRect(57, 2, 5, 4, jewel, .45);
		}
	}
	// src/universe/sceneFor.ts
	/**
	* sceneFor: the backdrop for a ship or a place of the shared list (universe.mjs, beside this file).
	*
	*   portraitParamsOf(id)                                        // the backdrop the seed rolls, as ever
	*   { ...portraitParamsOf(id), backgroundType: sceneFor({ cockpit: 'FF-37' }) }   // in her cockpit
	*   { ...portraitParamsOf(id), backgroundType: sceneFor({ place: 'dustworks' }) } // on Dust
	*
	* The scenes it names are never rolled by a seed: asking is the only way to them.
	*/
	/**
	* The scenes a place of the atlas is painted as, the best first. A place not here (a deck, mostly) takes the scene of
	* what it stands in: the Dustworks is on Dust, the Brig is aboard Freeport.
	*/
	var PLACE_SCENES = {
		dust: ["dust", "planet"],
		frost: ["frost", "planet"],
		hangar: ["hangarbay", "hangar"],
		freeport: ["freeport", "station"]
	};
	/** A world with no scene of its own yet (Tide, Cinder, Verdance): a planet in the window. */
	var PLANET_SCENES = ["planet"];
	/** Open space, whichever region of it. */
	var REGION_SCENES = ["nebula"];
	/** Aboard a big ship that is a place of her own (the carrier): her hangar deck. */
	var SHIP_SCENES = ["hangar", "station"];
	/** A cockpit the list has no scene of its own for (another ship). */
	var ANY_COCKPIT = "cockpit";
	/** The scenes painted for the ships and places of the list, none of them rolled by a seed. */
	var UNIVERSE_SCENES = [
		...SHIP_COCKPITS,
		"car",
		"dust",
		"frost",
		"hangarbay",
		"freeport"
	];
	var own = (rec, key) => Object.prototype.hasOwnProperty.call(rec, key);
	/**
	* The scene name for a cockpit ship or a place of the shared list, to pass as backgroundType.
	*
	* cockpit: one of the four cockpit ships or the space car gives her own cockpit; any other ship gives the plain cockpit.
	* place: Dust, Frost, the station or the hangar gives its own scene, another world the plain planet; a deck gives the scene of what it stands in
	* (dustworks is dust, arrivals is freeport); a region of space, or a deck out in one, gives nebula; a big ship that is a
	* place of her own (the carrier) gives the plain hangar.
	* With both, the cockpit wins: the sitter is aboard.
	*
	* It only names what the active config can paint, falling back to a plainer scene of the same kind (planet for
	* dust, station for freeport). It gives undefined when the list has no such ship or place, or the config no scene
	* for it; as a backgroundType that leaves the seed's own backdrop.
	*/
	function sceneFor(ask = {}) {
		const scenes = getAvatarConfig().scenes;
		const can = (name) => BUILTIN_BACKGROUNDS.includes(name) || own(scenes, name) && typeof scenes[name] === "function";
		if (ask.cockpit) {
			const ship = shipOf(ask.cockpit);
			if (ship && ship.kind === "cockpit" && can(ship.id)) return ship.id;
			if (ship && can(ANY_COCKPIT)) return ANY_COCKPIT;
		}
		if (ask.place && own(PLACES, ask.place)) for (const id of whereIs(ask.place)) {
			const scene = (PLACE_SCENES[id] ?? (PLACES[id].kind === "region" ? REGION_SCENES : PLACES[id].kind === "planet" ? PLANET_SCENES : PLACES[id].kind === "ship" ? SHIP_SCENES : [])).find(can);
			if (scene) return scene;
		}
	}
	// src/core/perf.ts
	/** The switches as they stand. Read it; change it with setAvatarPerf. */
	var PERF = {
		cache: true,
		stats: false
	};
	/** Change the kit's switches; gives them back as they now stand. */
	function setAvatarPerf(change = {}) {
		if (change.cache !== void 0) PERF.cache = !!change.cache;
		if (change.stats !== void 0) PERF.stats = !!change.stats;
		return { ...PERF };
	}
	var ZERO = {
		portraits: 0,
		faces: 0,
		repaints: 0,
		damage: 0,
		composites: 0,
		buffers: 0,
		bodies: 0,
		makeMs: 0,
		showMs: 0,
		worstMs: 0
	};
	/** What the kit did since the last resetAvatarStats(). The same object every time: read it, do not keep it. */
	var avatarStats = { ...ZERO };
	function resetAvatarStats() {
		Object.assign(avatarStats, ZERO);
	}
	/** The clock the kit times itself and its queue with (ms). */
	var clock = typeof performance !== "undefined" && typeof performance.now === "function" ? () => performance.now() : () => Date.now();
	/** A piece of work that started at `t0` (from clock(), or 0 when stats are off) is over: add it to a total. */
	function spent(t0, key) {
		if (!t0) return;
		const d = clock() - t0;
		avatarStats[key] += d;
		if (d > avatarStats.worstMs) avatarStats.worstMs = d;
	}
	/** clock() when stats are on, else 0 (and spent() then does nothing). */
	function started() {
		return PERF.stats ? clock() || 1e-9 : 0;
	}
	// src/core/PixelBuffer.ts
	/**
	* PixelBuffer - Shared pixel-art drawing primitive for procedural generators
	*
	* The generators in src/generators/ historically drew every pixel with the
	* `ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1)` pattern (~750 call sites).
	* That is both verbose and slow: each call sets a style string and issues a
	* separate canvas op. PixelBuffer replaces that pattern with writes into a
	* single backing ImageData that is flushed to the canvas once, while keeping a
	* `.ctx` escape hatch for the passes that genuinely need Canvas2D features
	* (gradients, drawImage, composite ops, text).
	*
	* Semantics are chosen to match the old code exactly:
	*  - setPixel(x, y, color, alpha) === `fillStyle = color; globalAlpha = alpha;
	*    fillRect(x, y, 1, 1)` — i.e. source-over compositing onto whatever is
	*    already in the buffer, with out-of-bounds writes clipped away.
	*  - Reading `.ctx` flushes pending pixel writes first, and the next setPixel
	*    re-syncs from the canvas, so pixel writes and ctx draws can be freely
	*    interleaved (e.g. a pattern loop followed by a composite-op damage pass).
	*
	* Typical use:
	*   const buf = new PixelBuffer(width, height);
	*   buf.setPixel(x, y, "#667788");
	*   buf.setPixel(x, y, colorInfo.color, colorInfo.alpha);
	*   applyDamage(buf.ctx);        // escape hatch, auto-flushes
	*   return buf.toCanvas();
	*/
	var COLOR_CACHE_CAP = 4096;
	var colorCache = /* @__PURE__ */ new Map();
	var lastColor = null;
	var lastRgba = [
		0,
		0,
		0,
		0
	];
	var parseCanvas = null;
	function parseCssColor(color) {
		if (!parseCanvas) {
			const c = document.createElement("canvas");
			c.width = 1;
			c.height = 1;
			parseCanvas = c.getContext("2d", { willReadFrequently: true });
		}
		parseCanvas.clearRect(0, 0, 1, 1);
		parseCanvas.fillStyle = color;
		parseCanvas.fillRect(0, 0, 1, 1);
		const d = parseCanvas.getImageData(0, 0, 1, 1).data;
		return [
			d[0],
			d[1],
			d[2],
			d[3]
		];
	}
	/**
	* Parse a color string to [r, g, b, a] with channels in 0-255.
	* Fast-paths #rgb / #rrggbb / #rrggbbaa; falls back to the browser for the rest.
	*/
	function parseColor(color) {
		if (color === lastColor) return lastRgba;
		const cached = colorCache.get(color);
		if (cached) {
			lastColor = color;
			lastRgba = cached;
			return cached;
		}
		let rgba;
		if (color.charCodeAt(0) === 35) {
			const hex = color;
			if (hex.length === 7) rgba = [
				parseInt(hex.slice(1, 3), 16),
				parseInt(hex.slice(3, 5), 16),
				parseInt(hex.slice(5, 7), 16),
				255
			];
			else if (hex.length === 9) rgba = [
				parseInt(hex.slice(1, 3), 16),
				parseInt(hex.slice(3, 5), 16),
				parseInt(hex.slice(5, 7), 16),
				parseInt(hex.slice(7, 9), 16)
			];
			else if (hex.length === 4) rgba = [
				parseInt(hex[1] + hex[1], 16),
				parseInt(hex[2] + hex[2], 16),
				parseInt(hex[3] + hex[3], 16),
				255
			];
			else rgba = parseCssColor(color);
		} else if (color.charCodeAt(0) === 114) {
			const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(color);
			rgba = m ? [
				Math.round(parseFloat(m[1])),
				Math.round(parseFloat(m[2])),
				Math.round(parseFloat(m[3])),
				m[4] !== void 0 ? Math.round(parseFloat(m[4]) * 255) : 255
			] : parseCssColor(color);
		} else rgba = parseCssColor(color);
		if (colorCache.size >= COLOR_CACHE_CAP) colorCache.clear();
		colorCache.set(color, rgba);
		return rgba;
	}
	var PixelBuffer = class {
		constructor(width, height) {
			this.x1 = -1;
			this.y1 = -1;
			this.whole = false;
			this.blank = true;
			this.reread = false;
			this.needsResync = false;
			this.width = width;
			this.height = height;
			this.x0 = width;
			this.y0 = height;
			const canvas = document.createElement("canvas");
			canvas.width = width;
			canvas.height = height;
			const ctx = canvas.getContext("2d", { willReadFrequently: true });
			ctx.imageSmoothingEnabled = false;
			this._canvas = canvas;
			this._ctx = ctx;
			this.imageData = ctx.createImageData(width, height);
			this.data = this.imageData.data;
			avatarStats.buffers++;
		}
		/**
		* Draw a single pixel with source-over compositing.
		* Equivalent to `fillStyle = color; globalAlpha = alpha; fillRect(x, y, 1, 1)`.
		*/
		setPixel(x, y, color, alpha = 1) {
			x |= 0;
			y |= 0;
			if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
			if (this.needsResync) this.syncFromCanvas();
			const c = parseColor(color);
			this.blend((y * this.width + x) * 4, c[0], c[1], c[2], c[3] / 255 * alpha);
			if (x < this.x0) this.x0 = x;
			if (x > this.x1) this.x1 = x;
			if (y < this.y0) this.y0 = y;
			if (y > this.y1) this.y1 = y;
		}
		/**
		* Fill an axis-aligned rectangle with source-over compositing.
		* Equivalent to `fillStyle = color; globalAlpha = alpha; fillRect(x, y, w, h)`.
		*/
		fillRect(x, y, w, h, color, alpha = 1) {
			let x0 = x | 0;
			let y0 = y | 0;
			let x1 = x0 + (w | 0);
			let y1 = y0 + (h | 0);
			if (x0 < 0) x0 = 0;
			if (y0 < 0) y0 = 0;
			if (x1 > this.width) x1 = this.width;
			if (y1 > this.height) y1 = this.height;
			if (x0 >= x1 || y0 >= y1) return;
			if (this.needsResync) this.syncFromCanvas();
			const c = parseColor(color);
			const r = c[0], g = c[1], b = c[2];
			const srcA = c[3] / 255 * alpha;
			for (let py = y0; py < y1; py++) {
				let idx = (py * this.width + x0) * 4;
				for (let px = x0; px < x1; px++) {
					this.blend(idx, r, g, b, srcA);
					idx += 4;
				}
			}
			if (x0 < this.x0) this.x0 = x0;
			if (x1 - 1 > this.x1) this.x1 = x1 - 1;
			if (y0 < this.y0) this.y0 = y0;
			if (y1 - 1 > this.y1) this.y1 = y1 - 1;
		}
		/** Clear the entire buffer to transparent. */
		clear() {
			this.data.fill(0);
			this.x0 = this.width;
			this.y0 = this.height;
			this.x1 = this.y1 = -1;
			this.whole = !this.blank;
			this.reread = false;
			this.needsResync = false;
		}
		/**
		* Canvas2D context escape hatch for passes that need gradients, drawImage,
		* composite operations, or text. Pending pixel writes are flushed first, and
		* the next setPixel/fillRect re-reads the canvas so the two stay consistent.
		*/
		get ctx() {
			this.flush();
			this.needsResync = true;
			this.blank = false;
			return this._ctx;
		}
		/** The backing canvas, with all pending pixel writes flushed. */
		get canvas() {
			this.flush();
			this.needsResync = true;
			this.blank = false;
			return this._canvas;
		}
		/** Alias for `.canvas`: returns the finished canvas. */
		toCanvas() {
			return this.canvas;
		}
		/** Push pending pixel writes to the canvas. Called automatically as needed. */
		flush() {
			const any = this.x1 >= this.x0;
			if (this.whole || any && (this.reread || !PERF.cache)) this._ctx.putImageData(this.imageData, 0, 0);
			else if (any) this._ctx.putImageData(this.imageData, 0, 0, this.x0, this.y0, this.x1 - this.x0 + 1, this.y1 - this.y0 + 1);
			else return;
			this.x0 = this.width;
			this.y0 = this.height;
			this.x1 = this.y1 = -1;
			this.whole = false;
			this.reread = false;
			this.blank = false;
		}
		/**
		* Put this buffer's picture on another canvas of the same size in place of what it shows: the result of
		* `clearRect()` then `drawImage(buffer.toCanvas(), 0, 0)`, with no canvas in between and one call. A buffer
		* made once, then cleared and painted for each use, repaints a layer this way with no canvas made.
		*/
		copyTo(target) {
			if (this.needsResync) {
				target.clearRect(0, 0, this.width, this.height);
				target.drawImage(this._canvas, 0, 0);
				return;
			}
			target.putImageData(this.imageData, 0, 0);
		}
		syncFromCanvas() {
			this.imageData = this._ctx.getImageData(0, 0, this.width, this.height);
			this.data = this.imageData.data;
			this.needsResync = false;
			this.x0 = this.width;
			this.y0 = this.height;
			this.x1 = this.y1 = -1;
			this.whole = false;
			this.reread = true;
		}
		/**
		* Source-over blend of (r, g, b, srcA in 0-1) onto the pixel at byte `idx`.
		* Matches Canvas2D globalAlpha compositing exactly for opaque writes; translucent
		* pixels can differ within canvas's 8-bit premultiplied-alpha rounding (a few /255
		* at low alpha, ~1 in displayed premultiplied space): imperceptible.
		*/
		blend(idx, r, g, b, srcA) {
			const data = this.data;
			if (srcA >= 1) {
				data[idx] = r;
				data[idx + 1] = g;
				data[idx + 2] = b;
				data[idx + 3] = 255;
				return;
			}
			if (srcA <= 0) return;
			const dstA = data[idx + 3] / 255;
			const outA = srcA + dstA * (1 - srcA);
			if (outA <= 0) {
				data[idx] = data[idx + 1] = data[idx + 2] = data[idx + 3] = 0;
				return;
			}
			const w0 = srcA / outA;
			const w1 = dstA * (1 - srcA) / outA;
			data[idx] = r * w0 + data[idx] * w1;
			data[idx + 1] = g * w0 + data[idx + 1] * w1;
			data[idx + 2] = b * w0 + data[idx + 2] * w1;
			data[idx + 3] = outA * 255;
		}
	};
	// src/portrait/PortraitTypes.ts
	/**
	* Parallax configuration for each layer type
	*/
	var LAYER_PARALLAX_CONFIG = {
		background: 0,
		backHair: .3,
		body: .5,
		face: .7,
		eyeSockets: .72,
		eyeIris: .78,
		features: .75,
		facialHair: .8,
		damage: .8,
		frontHair: .9,
		headwear: 1,
		accessories: 1
	};
	/**
	* Default light direction (upper-left, slightly forward)
	*/
	var DEFAULT_LIGHT_DIRECTION = {
		x: -.5,
		y: -.4,
		z: .76
	};
	/**
	* Pre-defined lighting presets for different contexts
	*/
	var LIGHTING_PRESETS = {
		default: {
			direction: {
				x: -.5,
				y: -.4,
				z: .76
			},
			tint: {
				r: 1,
				g: 1,
				b: 1
			},
			intensity: 1
		},
		scanner: {
			direction: {
				x: 0,
				y: -.3,
				z: .95
			},
			tint: {
				r: .7,
				g: .9,
				b: 1
			},
			intensity: 1.1
		},
		station: {
			direction: {
				x: -.4,
				y: -.5,
				z: .77
			},
			tint: {
				r: 1,
				g: .95,
				b: .85
			},
			intensity: .95
		},
		trade: {
			direction: {
				x: -.3,
				y: -.4,
				z: .87
			},
			tint: {
				r: 1,
				g: .98,
				b: .9
			},
			intensity: 1
		},
		combat: {
			direction: {
				x: .3,
				y: -.2,
				z: .93
			},
			tint: {
				r: 1,
				g: .6,
				b: .5
			},
			intensity: 1.2
		},
		social: {
			direction: {
				x: 0,
				y: -.2,
				z: .98
			},
			tint: {
				r: 1,
				g: 1,
				b: 1
			},
			intensity: 1.05
		},
		planet_lava: {
			direction: {
				x: .2,
				y: .3,
				z: .93
			},
			tint: {
				r: 1,
				g: .6,
				b: .3
			},
			intensity: 1.15
		},
		planet_ice: {
			direction: {
				x: -.3,
				y: -.5,
				z: .81
			},
			tint: {
				r: .8,
				g: .95,
				b: 1
			},
			intensity: 1.1
		},
		planet_jungle: {
			direction: {
				x: -.4,
				y: -.3,
				z: .87
			},
			tint: {
				r: .85,
				g: 1,
				b: .8
			},
			intensity: .9
		},
		planet_desert: {
			direction: {
				x: .5,
				y: -.6,
				z: .62
			},
			tint: {
				r: 1,
				g: .9,
				b: .7
			},
			intensity: 1.2
		},
		planet_ocean: {
			direction: {
				x: -.2,
				y: -.4,
				z: .89
			},
			tint: {
				r: .8,
				g: .95,
				b: 1
			},
			intensity: .95
		},
		nebula: {
			direction: {
				x: .4,
				y: -.3,
				z: .87
			},
			tint: {
				r: .95,
				g: .8,
				b: 1
			},
			intensity: 1
		}
	};
	// src/portrait/layers/PortraitGarments.ts
	var CX$6 = 32;
	var GTOP = 42;
	var BOTTOM = 63;
	var SHOULDER_HW = 20;
	var BOTTOM_HW = 24;
	var LABCOAT$1 = {
		primary: "#d8d8d0",
		secondary: "#b8b8b0",
		accent: "#e8e8e2",
		outline: "#3a3a42"
	};
	var LAB_OPEN = "#3a3a42";
	/** The sea coats open on a white shirt and stock. */
	var SEA_COATS = /* @__PURE__ */ new Set(["frock_coat", "governor_coat"]);
	var SHIRT = "#e4e0d4";
	var SHIRT_SHADE = "#b8b4a8";
	var GOLD = "#d8b048";
	function bustBuildOf(gender) {
		if (gender === "male") return {
			shoulder: 2,
			hip: 0,
			chest: false
		};
		if (gender === "female") return {
			shoulder: -2,
			hip: 2,
			chest: true
		};
		return {
			shoulder: 0,
			hip: 0,
			chest: false
		};
	}
	function normalize(p) {
		const outline = p.outline ?? darkenColor(p.primary, .5);
		return {
			primary: p.primary,
			secondary: p.secondary,
			accent: p.accent,
			outline,
			lit: lightenColor(p.primary, .12),
			shade: darkenColor(p.primary, .18)
		};
	}
	function neckShapeOf(g) {
		switch (g) {
			case "vneck": return "vee";
			case "scoop": return "scoop";
			case "tank": return "tank";
			case "turtleneck": return "turtle";
			case "coat":
			case "buttonup":
			case "labcoat":
			case "frock_coat":
			case "governor_coat": return "lapel";
			case "corsair_vest": return "vee";
			case "jacket":
			case "hoodie": return "zip";
			case "robe": return "shawl";
			case "poncho": return "slit";
			default: return "crew";
		}
	}
	/**
	* Half-width of the bust on row y: a collar that hugs the neck, the slope of
	* the shoulders running out to the shoulder point, then the arms dropping
	* nearly straight to the bottom edge.
	*/
	var SLOPE = [
		.5,
		.64,
		.78,
		.88,
		.95
	];
	function halfWidth(y, shoulderHW, bottomHW, chest) {
		if (y < GTOP) return 0;
		const drop = y - GTOP;
		if (drop < SLOPE.length) return Math.round(shoulderHW * SLOPE[drop]);
		const t = (y - (GTOP + SLOPE.length)) / (BOTTOM - (GTOP + SLOPE.length));
		return shoulderHW + (bottomHW - shoulderHW) * t;
	}
	function clipTo(buf, inside) {
		const setPixel = (x, y, color, alpha = 1) => {
			if (inside(x, y)) buf.setPixel(x, y, color, alpha);
		};
		return {
			setPixel,
			fillRect(x, y, w, h, color, alpha = 1) {
				for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) setPixel(px, py, color, alpha);
			}
		};
	}
	/** Center hole (skin / shirt / open-front) half-width at row y. */
	function neckCut(y, shape) {
		const t = y - GTOP;
		switch (shape) {
			case "crew": return t <= 1 ? 3 - t : 0;
			case "zip": return t <= 1 ? 2 - t : 0;
			case "vee": return y <= 51 ? Math.max(0, Math.round(6 * (1 - t / 9))) : 0;
			case "lapel": return y <= 49 ? Math.max(0, Math.round(7 * (1 - t / 7))) : 0;
			case "shawl": return y <= 54 ? Math.max(0, Math.round(8 * (1 - t / 12))) : 0;
			case "scoop": return [
				7,
				8,
				8,
				7,
				5,
				3,
				1
			][t] ?? 0;
			case "tank": return [
				8,
				8,
				7,
				6,
				5,
				4,
				3,
				1
			][t] ?? 0;
			case "slit": return t <= 1 ? 2 - t : 0;
			case "turtle": return 0;
			default: return 0;
		}
	}
	function paintBust(buf, opts) {
		const family = GARMENT_FAMILY[opts.clothing] ?? "slim";
		const cloth = normalize(opts.clothing === "labcoat" ? LABCOAT$1 : opts.clothingPalette);
		const skin = opts.skinPalette;
		const build = bustBuildOf(opts.gender);
		const extraWide = family === "bulk" || opts.clothing === "vacsuit" ? 2 : 0;
		const flare = family === "drape" ? 4 : opts.clothing === "coat" || opts.clothing === "frock_coat" || opts.clothing === "governor_coat" ? 2 : 0;
		const shoulderHW = SHOULDER_HW + build.shoulder + extraWide;
		const bottomHW = BOTTOM_HW + build.hip + flare;
		const shape = neckShapeOf(opts.clothing);
		const hwAt = (y) => Math.round(halfWidth(y, shoulderHW, bottomHW, build.chest));
		const turtle = shape === "turtle";
		const turtleHw = (y) => Math.round(6 + 2 * ((y - 36) / 12)) + 1;
		const inside = (x, y) => {
			if (y > BOTTOM) return false;
			const dx = Math.abs(x - CX$6);
			if (y >= GTOP) return dx <= hwAt(y);
			return turtle && y >= 38 && dx <= turtleHw(y);
		};
		const px = clipTo(buf, inside);
		if (turtle) for (let y = 38; y < GTOP; y++) {
			const hw = turtleHw(y);
			buf.fillRect(CX$6 - hw, y, hw * 2 + 1, 1, cloth.primary);
		}
		for (let y = GTOP; y <= BOTTOM; y++) {
			const hw = hwAt(y);
			const cut = neckCut(y, shape);
			for (let dx = -hw; dx <= hw; dx++) {
				if (Math.abs(dx) < cut) continue;
				buf.setPixel(CX$6 + dx, y, cloth.primary);
			}
		}
		paintNeckFill(buf, shape, skin, cloth, opts.clothing);
		switch (family) {
			case "slim":
				paintSlim(px, opts.clothing, cloth, skin, shoulderHW);
				break;
			case "layered":
				paintLayered(px, opts.clothing, cloth, skin, shoulderHW);
				break;
			case "suit":
				paintSuit(px, opts.clothing, cloth, skin, shoulderHW);
				break;
			case "bulk":
				paintBulk(px, opts.clothing, cloth, shoulderHW);
				break;
			case "drape": paintDrape(px, opts.clothing, cloth, skin);
		}
		if (opts.factionArchetype) dressBustCreed((x, y, color) => px.setPixel(x, y, color), opts.factionArchetype, CX$6, 55);
		const SHADE = "#0c0814";
		const bare = opts.clothing === "tank";
		const arm = shoulderHW - 7;
		for (let y = turtle ? 38 : GTOP; y <= BOTTOM; y++) {
			const hw = y >= GTOP ? hwAt(y) : turtleHw(y);
			for (let dx = -hw; dx <= hw; dx++) {
				const x = CX$6 + dx;
				const fromEdge = hw - Math.abs(dx);
				let depth = 0;
				while (depth < 4 && inside(x, y - depth - 1)) depth++;
				if (dx > 0 && fromEdge < 5) buf.setPixel(x, y, SHADE, fromEdge < 2 ? .34 : .2);
				else if (dx < -5 && depth >= 1 && depth <= 2 && y >= GTOP) buf.setPixel(x, y, "#ffffff", .13);
				if (y >= 53 && dx === arm) buf.setPixel(x, y, SHADE, .32);
				if (y >= 53 && dx === -arm) buf.setPixel(x, y, SHADE, .2);
				if (y >= GTOP && y <= 44 && dx >= -2 && dx <= 8 && Math.abs(dx) >= neckCut(y, shape)) buf.setPixel(x, y, SHADE, .22);
				if (build.chest && y === 54 && Math.abs(dx) >= 3 && Math.abs(dx) <= 8) buf.setPixel(x, y, SHADE, .16);
			}
		}
		const edge = darkenColor(cloth.primary, .42);
		for (let y = turtle ? 38 : GTOP; y <= BOTTOM; y++) {
			const hw = y >= GTOP ? hwAt(y) : turtleHw(y);
			for (let dx = -hw; dx <= hw; dx++) {
				const x = CX$6 + dx;
				if (Math.abs(dx) < neckCut(y, shape)) continue;
				if (!(!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) && Math.abs(dx) > 8)) continue;
				buf.setPixel(x, y, bare && y <= 47 && Math.abs(dx) >= 8 ? skin.deep : edge);
			}
		}
	}
	function paintNeckFill(buf, shape, skin, cloth, g) {
		if (shape === "turtle") {
			buf.fillRect(26, 39, 13, 1, cloth.shade);
			buf.fillRect(26, 41, 13, 1, cloth.secondary);
			return;
		}
		for (let y = GTOP; y <= BOTTOM; y++) {
			const cut = neckCut(y, shape);
			if (cut <= 0) continue;
			for (let dx = -(cut - 1); dx <= cut - 1; dx++) {
				const x = CX$6 + dx;
				if (shape === "lapel") {
					const inner = g === "labcoat" ? LAB_OPEN : SEA_COATS.has(g) ? SHIRT : lightenColor(cloth.secondary, .18);
					buf.setPixel(x, y, inner);
				} else if (y > 48) buf.setPixel(x, y, Math.abs(dx) >= cut - 1 ? skin.shadow : skin.base);
			}
		}
	}
	function paintSlim(buf, g, cloth, skin, shoulderHW) {
		if (g === "casual" || g === "polo" || g === "turtleneck" || g === "sweater") buf.fillRect(CX$6, 48, 1, 12, cloth.shade);
		switch (g) {
			case "polo":
				buf.setPixel(28, 43, cloth.accent);
				buf.setPixel(29, 44, cloth.accent);
				buf.setPixel(36, 43, cloth.accent);
				buf.setPixel(35, 44, cloth.accent);
				buf.setPixel(29, 43, cloth.lit);
				buf.setPixel(35, 43, cloth.lit);
				buf.setPixel(CX$6, 49, cloth.accent);
				buf.setPixel(CX$6, 52, cloth.accent);
				break;
			case "vneck":
				buf.setPixel(26, 43, cloth.accent);
				buf.setPixel(38, 43, cloth.accent);
				break;
			case "scoop":
				buf.fillRect(25, 44, 3, 1, cloth.accent);
				buf.fillRect(37, 44, 3, 1, cloth.accent);
				break;
			case "tank":
				for (let y = GTOP; y <= 47; y++) {
					const hw = Math.round(halfWidth(y, shoulderHW, shoulderHW, false));
					for (let dx = 8; dx <= hw; dx++) {
						const edge = dx >= hw - 1;
						buf.setPixel(CX$6 - dx, y, edge ? skin.shadow : skin.base);
						buf.setPixel(CX$6 + dx, y, edge ? skin.shadow : skin.base);
					}
				}
				buf.fillRect(25, 42, 2, 7, cloth.primary);
				buf.fillRect(38, 42, 2, 7, cloth.primary);
				break;
			case "turtleneck":
				buf.fillRect(26, 42, 13, 1, cloth.lit);
				break;
			case "sweater":
				buf.fillRect(22, 62, 21, 1, cloth.shade);
				buf.fillRect(27, 43, 11, 1, cloth.secondary);
				break;
			case "sailor_stripes":
				for (let y = 44; y <= BOTTOM; y++) if ((y - GTOP) % 4 >= 2) buf.fillRect(2, y, 61, 1, SHIRT);
				buf.fillRect(27, 43, 11, 1, cloth.secondary);
				buf.fillRect(28, 44, 9, 1, cloth.shade);
				break;
			case "tshirt":
				buf.fillRect(27, 43, 11, 1, cloth.secondary);
				buf.fillRect(28, 44, 9, 1, cloth.lit);
				break;
			default: buf.fillRect(28, 43, 9, 1, cloth.secondary);
		}
	}
	function paintLayered(buf, g, cloth, skin, shoulderHW) {
		if (g === "frock_coat" || g === "governor_coat") {
			paintSeaCoat(buf, g, cloth, shoulderHW);
			return;
		}
		if (g === "coat" || g === "buttonup") {
			for (let i = 0; i < 6; i++) {
				buf.setPixel(25 + i, 43 + i, cloth.accent);
				buf.setPixel(39 - i, 43 + i, cloth.accent);
			}
			if (g === "buttonup") {
				buf.setPixel(CX$6, 50, cloth.accent);
				buf.setPixel(CX$6, 53, cloth.accent);
				buf.setPixel(CX$6, 56, cloth.accent);
			}
			if (g === "coat") {
				buf.fillRect(CX$6 - shoulderHW, 58, shoulderHW * 2 + 1, 5, cloth.primary);
				buf.fillRect(CX$6 - shoulderHW, 58, 1, 5, cloth.shade);
				buf.fillRect(CX$6 + shoulderHW, 58, 1, 5, cloth.shade);
				buf.fillRect(31, 49, 3, 12, cloth.shade);
				buf.fillRect(CX$6 - shoulderHW, 62, shoulderHW * 2 + 1, 1, cloth.shade);
			}
		} else {
			buf.fillRect(CX$6, 44, 1, 16, cloth.shade);
			for (let y = 45; y <= 59; y += 2) buf.setPixel(CX$6, y, cloth.accent);
			buf.fillRect(27, 43, 11, 1, cloth.secondary);
			if (g === "hoodie") {
				buf.fillRect(20, 42, 7, 2, cloth.shade);
				buf.fillRect(38, 42, 7, 2, cloth.shade);
				buf.fillRect(19, 44, 6, 1, cloth.shade);
				buf.fillRect(40, 44, 6, 1, cloth.shade);
				buf.fillRect(30, 47, 1, 4, cloth.secondary);
				buf.fillRect(34, 47, 1, 4, cloth.secondary);
				buf.setPixel(30, 51, cloth.lit);
				buf.setPixel(34, 51, cloth.lit);
			}
		}
	}
	/** Frock coat (epaulettes, two rows of gold buttons) and governor's coat (sash, star). */
	function paintSeaCoat(buf, g, cloth, shoulderHW) {
		const gold = g === "frock_coat" ? GOLD : cloth.accent;
		buf.fillRect(30, 42, 5, 3, SHIRT);
		buf.setPixel(CX$6, 45, SHIRT_SHADE);
		buf.fillRect(31, 46, 3, 2, SHIRT);
		for (let i = 0; i < 7; i++) {
			buf.setPixel(24 + i, 43 + i, cloth.secondary);
			buf.setPixel(23 + i, 43 + i, cloth.secondary);
			buf.setPixel(40 - i, 43 + i, cloth.secondary);
			buf.setPixel(41 - i, 43 + i, cloth.secondary);
			buf.setPixel(25 + i, 43 + i, gold);
			buf.setPixel(39 - i, 43 + i, gold);
		}
		buf.fillRect(CX$6, 50, 1, 13, cloth.shade);
		if (g === "frock_coat") {
			buf.fillRect(CX$6 - shoulderHW + 1, 45, 7, 2, GOLD);
			buf.fillRect(CX$6 + shoulderHW - 7, 45, 7, 2, GOLD);
			buf.fillRect(CX$6 - shoulderHW + 2, 45, 5, 1, lightenColor(GOLD, .25));
			buf.fillRect(CX$6 + shoulderHW - 6, 45, 5, 1, lightenColor(GOLD, .25));
			for (let i = 0; i < 7; i += 2) {
				buf.fillRect(CX$6 - shoulderHW + 1 + i, 47, 1, 2, darkenColor(GOLD, .2));
				buf.fillRect(CX$6 + shoulderHW - 7 + i, 47, 1, 2, darkenColor(GOLD, .2));
			}
			for (let y = 51; y <= 60; y += 3) {
				buf.setPixel(28, y, GOLD);
				buf.setPixel(36, y, GOLD);
			}
			buf.fillRect(CX$6 - shoulderHW - 1, 61, 6, 2, GOLD);
			buf.fillRect(CX$6 + shoulderHW - 4, 61, 6, 2, GOLD);
		} else {
			const sash = cloth.accent;
			for (let i = 0; i < 17; i++) {
				const x = 45 - i;
				const y = 45 + i;
				buf.setPixel(x, y, sash);
				buf.setPixel(x - 1, y, sash);
				buf.setPixel(x - 2, y, sash);
				buf.setPixel(x - 3, y, darkenColor(sash, .25));
			}
			buf.fillRect(22, 50, 3, 1, "#f0e0a0");
			buf.fillRect(23, 49, 1, 3, "#f0e0a0");
			buf.setPixel(23, 50, GOLD);
			for (let y = 52; y <= 58; y += 3) buf.fillRect(26, y, 3, 1, GOLD);
		}
	}
	function paintSuit(buf, g, cloth, skin, shoulderHW) {
		switch (g) {
			case "overalls": {
				const shirt = lightenColor(cloth.secondary, .25);
				buf.fillRect(CX$6 - shoulderHW, 42, shoulderHW - 7, 6, shirt);
				buf.fillRect(40, 42, shoulderHW - 7, 6, shirt);
				buf.fillRect(24, 48, 17, 15, cloth.primary);
				buf.fillRect(24, 48, 17, 1, cloth.lit);
				buf.fillRect(25, 43, 2, 6, cloth.primary);
				buf.fillRect(38, 43, 2, 6, cloth.primary);
				buf.setPixel(26, 49, cloth.accent);
				buf.setPixel(38, 49, cloth.accent);
				buf.fillRect(28, 53, 9, 4, cloth.shade);
				break;
			}
			case "labcoat":
				buf.fillRect(CX$6, 44, 1, 17, LAB_OPEN);
				for (let i = 0; i < 5; i++) {
					buf.setPixel(26 + i, 43 + i, cloth.secondary);
					buf.setPixel(38 - i, 43 + i, cloth.secondary);
				}
				buf.fillRect(36, 53, 5, 4, cloth.secondary);
				buf.setPixel(37, 51, "#3050a0");
				break;
			case "uniform":
				buf.fillRect(CX$6 - shoulderHW + 1, 46, 6, 2, cloth.accent);
				buf.fillRect(CX$6 + shoulderHW - 6, 46, 6, 2, cloth.accent);
				buf.fillRect(CX$6, 44, 1, 16, cloth.shade);
				for (let y = 48; y <= 57; y += 3) {
					buf.setPixel(29, y, cloth.accent);
					buf.setPixel(35, y, cloth.accent);
				}
				buf.fillRect(27, 43, 11, 1, cloth.secondary);
				buf.fillRect(37, 49, 3, 1, cloth.accent);
				break;
			case "hazmat":
				buf.fillRect(24, 41, 17, 3, cloth.shade);
				buf.fillRect(25, 42, 15, 1, cloth.lit);
				buf.fillRect(CX$6 - shoulderHW + 2, 50, shoulderHW * 2 - 3, 3, cloth.accent);
				buf.fillRect(26, 54, 13, 1, cloth.shade);
				break;
			case "racer":
				for (let i = 0; i < 12; i++) {
					buf.setPixel(28 + Math.floor(i / 3), 45 + i, cloth.accent);
					buf.setPixel(29 + Math.floor(i / 3), 45 + i, cloth.lit);
				}
				buf.fillRect(CX$6 - shoulderHW + 1, 47, 5, 2, cloth.accent);
				buf.fillRect(CX$6 + shoulderHW - 5, 47, 5, 2, cloth.accent);
				break;
			case "vacsuit":
				buf.fillRect(23, 41, 19, 3, cloth.shade);
				buf.fillRect(24, 42, 17, 1, cloth.lit);
				buf.fillRect(27, 50, 11, 8, cloth.shade);
				buf.fillRect(28, 51, 9, 6, cloth.secondary);
				buf.setPixel(30, 53, cloth.accent);
				buf.setPixel(34, 53, cloth.accent);
				buf.setPixel(CX$6, 55, cloth.lit);
				break;
			default:
				buf.fillRect(CX$6, 44, 1, 16, darkenColor(cloth.primary, .28));
				buf.setPixel(CX$6, 47, cloth.accent);
				buf.fillRect(27, 43, 11, 1, cloth.secondary);
				if (g === "flightsuit") {
					buf.fillRect(CX$6 - shoulderHW + 2, 47, 4, 3, cloth.accent);
					buf.fillRect(35, 52, 5, 3, cloth.shade);
					buf.fillRect(24, 52, 5, 3, cloth.shade);
				}
		}
	}
	function paintBulk(buf, g, cloth, shoulderHW) {
		buf.fillRect(CX$6 - shoulderHW + 1, 51, shoulderHW * 2 - 1, 1, cloth.shade);
		buf.fillRect(CX$6 - shoulderHW + 1, 55, shoulderHW * 2 - 1, 1, cloth.shade);
		if (g === "corsair_vest") {
			buf.fillRect(CX$6 - shoulderHW, 42, shoulderHW - 6, 22, SHIRT);
			buf.fillRect(39, 42, shoulderHW - 6, 22, SHIRT);
			for (let y = 46; y <= 62; y += 4) {
				buf.fillRect(CX$6 - shoulderHW + 2, y, 3, 1, SHIRT_SHADE);
				buf.fillRect(CX$6 + shoulderHW - 4, y, 3, 1, SHIRT_SHADE);
			}
			for (let y = 44; y <= 63; y++) {
				const open = y <= 50 ? Math.max(1, 7 - (y - 44)) : 1;
				const w = 7 + Math.floor((y - 44) * .25);
				for (let dx = -open; dx <= open; dx++) if (Math.abs(dx) >= neckCut(y, "vee") && y < 58) buf.setPixel(CX$6 + dx, y, SHIRT);
				buf.fillRect(CX$6 - open - w, y, w, 1, cloth.primary);
				buf.fillRect(CX$6 + open + 1, y, w, 1, cloth.primary);
				buf.setPixel(CX$6 - open - 1, y, cloth.accent);
				buf.setPixel(CX$6 + open + 1, y, cloth.accent);
			}
			buf.fillRect(19, 58, 27, 3, cloth.accent);
			buf.fillRect(19, 60, 27, 1, darkenColor(cloth.accent, .3));
			buf.fillRect(38, 61, 3, 2, darkenColor(cloth.accent, .15));
			return;
		}
		if (g === "armor") {
			buf.fillRect(CX$6 - shoulderHW, 43, 8, 6, cloth.lit);
			buf.fillRect(CX$6 + shoulderHW - 7, 43, 8, 6, cloth.lit);
			buf.fillRect(CX$6 - shoulderHW, 49, 8, 1, cloth.accent);
			buf.fillRect(CX$6 + shoulderHW - 7, 49, 8, 1, cloth.accent);
			buf.fillRect(31, 48, 3, 13, cloth.lit);
			buf.setPixel(23, 49, cloth.accent);
			buf.setPixel(41, 49, cloth.accent);
		} else {
			const shirt = lightenColor(cloth.secondary, .28);
			buf.fillRect(CX$6 - shoulderHW, 42, shoulderHW - 7, 7, shirt);
			buf.fillRect(40, 42, shoulderHW - 7, 7, shirt);
			for (let y = 48; y <= BOTTOM; y++) {
				const w = 7 + Math.floor((y - 48) * .7);
				buf.fillRect(CX$6 - w, y, w * 2 + 1, 1, darkenColor(cloth.primary, .12));
			}
			for (let i = 0; i < 6; i++) {
				buf.setPixel(31, 48 + i, lightenColor(cloth.secondary, .28));
				buf.setPixel(33, 48 + i, lightenColor(cloth.secondary, .28));
			}
			buf.setPixel(28, 52, cloth.accent);
			buf.setPixel(28, 56, cloth.accent);
		}
	}
	function paintDrape(buf, g, cloth, skin) {
		switch (g) {
			case "apron":
				buf.fillRect(23, 47, 19, 16, cloth.secondary);
				buf.fillRect(25, 46, 15, 17, lightenColor(cloth.primary, .05));
				buf.fillRect(25, 46, 15, 1, cloth.lit);
				buf.fillRect(28, 42, 2, 5, cloth.primary);
				buf.fillRect(35, 42, 2, 5, cloth.primary);
				buf.fillRect(24, 57, 17, 1, cloth.shade);
				buf.fillRect(28, 51, 9, 4, darkenColor(cloth.primary, .1));
				break;
			case "poncho":
				buf.fillRect(30, 42, 5, 2, skin.shadow);
				for (let i = 0; i < 11; i++) buf.setPixel(21 + i, 49 + i, cloth.shade);
				for (let x = 12; x <= 52; x += 3) buf.setPixel(x, BOTTOM, cloth.accent);
				break;
			default:
				buf.fillRect(CX$6, 45, 1, 18, darkenColor(cloth.primary, .3));
				for (let i = 0; i < 8; i++) {
					buf.setPixel(24 + i, 43 + i, cloth.accent);
					buf.setPixel(40 - i, 43 + i, cloth.accent);
				}
				buf.fillRect(18, 56, 4, 1, cloth.shade);
				buf.fillRect(43, 56, 4, 1, cloth.shade);
		}
	}
	// src/portrait/layers/PixelSet.ts
	/**
	* A set of picture cells, for the painters that ask "is the cell beside this one part of the shape?" several times
	* for every pixel (a mass of hair, a hat). One byte a cell in a table kept between uses: asking is one read.
	* It answers exactly as the Set of `(y << 7) | (x & 0x7f)` keys it replaces: any x, any y from 0 up.
	*/
	var PixelSet = class {
		constructor() {
			this.bits = /* @__PURE__ */ new Uint8Array(16384);
			this.rows = 128;
			this.lo = 0;
			this.hi = -1;
		}
		/** Empty the set. */
		clear() {
			if (this.hi >= this.lo) this.bits.fill(0, this.lo << 7, this.hi + 1 << 7);
			this.lo = this.rows;
			this.hi = -1;
			return this;
		}
		add(x, y) {
			if (y < 0) return;
			if (y >= this.rows) {
				const rows = Math.max(y + 1, this.rows * 2), bits = new Uint8Array(rows << 7);
				bits.set(this.bits);
				this.bits = bits;
				this.rows = rows;
			}
			this.bits[y << 7 | x & 127] = 1;
			if (y < this.lo) this.lo = y;
			if (y > this.hi) this.hi = y;
		}
		has(x, y) {
			return y >= 0 && y < this.rows && this.bits[y << 7 | x & 127] === 1;
		}
	};
	// src/portrait/layers/PortraitHeadwear.ts
	var CX$5 = 32;
	var sym = (y, hw) => ({
		y,
		a: -hw,
		b: hw
	});
	function clothColors(c) {
		return {
			crown: c.primary,
			shade: darkenColor(c.primary, .2),
			lit: lightenColor(c.primary, .14),
			brim: darkenColor(c.primary, .28),
			band: darkenColor(c.primary, .4),
			accent: c.accent,
			outline: c.outline ?? darkenColor(c.primary, .5)
		};
	}
	function fixed(crown, brim, band, accent) {
		return {
			crown,
			shade: darkenColor(crown, .2),
			lit: lightenColor(crown, .16),
			brim,
			band,
			accent,
			outline: darkenColor(crown, .5)
		};
	}
	var HEADWEAR = {
		cap: {
			rows: [
				sym(6, 8),
				sym(7, 10),
				sym(8, 12),
				sym(9, 12),
				sym(10, 12),
				sym(11, 12)
			],
			brim: [
				sym(12, 13),
				sym(13, 14),
				sym(14, 11)
			],
			band: {
				y: 11,
				hw: 12
			},
			coversHair: true,
			color: "cloth"
		},
		pilot_cap: {
			rows: [
				sym(5, 9),
				sym(6, 12),
				sym(7, 13),
				sym(8, 13),
				sym(9, 13),
				sym(10, 13),
				sym(11, 14),
				sym(12, 14),
				{
					y: 14,
					a: -15,
					b: -12
				},
				{
					y: 14,
					a: 12,
					b: 15
				},
				{
					y: 16,
					a: -16,
					b: -13
				},
				{
					y: 16,
					a: 13,
					b: 16
				},
				{
					y: 18,
					a: -16,
					b: -14
				},
				{
					y: 18,
					a: 14,
					b: 16
				}
			],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(29, 8, 6, 1, c.accent);
			}
		},
		bandana: {
			rows: [
				sym(8, 11),
				sym(9, 12),
				sym(10, 13),
				sym(11, 13),
				sym(12, 14)
			],
			coversHair: false,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(43, 10, 4, 3, c.shade);
				buf.setPixel(46, 13, c.outline);
			}
		},
		beanie: {
			rows: [
				sym(4, 6),
				sym(5, 9),
				sym(6, 11),
				sym(7, 12),
				sym(8, 13),
				sym(9, 13),
				sym(10, 13),
				sym(11, 13)
			],
			brim: [sym(12, 14), sym(13, 14)],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				for (let x = 20; x <= 44; x += 3) buf.setPixel(x, 8, c.shade);
			}
		},
		beret: {
			rows: [
				{
					y: 4,
					a: -4,
					b: 8
				},
				{
					y: 5,
					a: -6,
					b: 10
				},
				{
					y: 6,
					a: -8,
					b: 12
				},
				{
					y: 7,
					a: -10,
					b: 12
				},
				{
					y: 8,
					a: -11,
					b: 12
				},
				{
					y: 9,
					a: -12,
					b: 12
				},
				{
					y: 10,
					a: -12,
					b: 12
				},
				{
					y: 11,
					a: -12,
					b: 12
				}
			],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				buf.setPixel(42, 4, c.accent);
			}
		},
		fedora: {
			rows: [
				sym(4, 6),
				sym(5, 8),
				sym(6, 9),
				sym(7, 10),
				sym(8, 10),
				sym(9, 11),
				sym(10, 11)
			],
			brim: [
				sym(11, 16),
				sym(12, 17),
				sym(13, 16)
			],
			band: {
				y: 10,
				hw: 11
			},
			coversHair: true,
			color: "cloth"
		},
		tricorn: {
			rows: [
				sym(2, 4),
				sym(3, 6),
				sym(4, 8),
				sym(5, 9),
				sym(6, 10),
				sym(7, 11),
				sym(8, 11),
				sym(9, 12)
			],
			brim: [
				{
					y: 10,
					a: -18,
					b: -12
				},
				{
					y: 10,
					a: 12,
					b: 18
				},
				{
					y: 11,
					a: -16,
					b: -11
				},
				{
					y: 11,
					a: 11,
					b: 16
				},
				sym(12, 14),
				sym(13, 13)
			],
			coversHair: true,
			color: () => fixed("#3a2c20", "#2c2018", "#c8a040", "#c8a040"),
			extra: (buf, c) => {
				buf.fillRect(25, 8, 15, 1, c.accent);
			}
		},
		cowboy: {
			rows: [
				sym(2, 4),
				sym(3, 6),
				sym(4, 8),
				sym(5, 9),
				sym(6, 10),
				sym(7, 10),
				sym(8, 11),
				sym(9, 11)
			],
			brim: [
				sym(10, 20),
				sym(11, 22),
				sym(12, 21),
				sym(13, 18)
			],
			band: {
				y: 9,
				hw: 11
			},
			coversHair: true,
			color: () => fixed("#a87040", "#8a5c34", "#6c4420", "#6c4420")
		},
		hood: {
			rows: [
				sym(2, 4),
				sym(3, 8),
				sym(4, 11),
				sym(5, 13),
				sym(6, 14),
				sym(7, 15),
				sym(8, 16),
				sym(9, 16),
				sym(10, 16),
				sym(11, 16),
				sym(12, 16),
				sym(13, 16),
				{
					y: 14,
					a: -17,
					b: -13
				},
				{
					y: 14,
					a: 13,
					b: 17
				},
				{
					y: 18,
					a: -17,
					b: -14
				},
				{
					y: 18,
					a: 14,
					b: 17
				},
				{
					y: 22,
					a: -17,
					b: -14
				},
				{
					y: 22,
					a: 14,
					b: 17
				},
				{
					y: 26,
					a: -16,
					b: -14
				},
				{
					y: 26,
					a: 14,
					b: 16
				}
			],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(20, 12, 25, 1, c.shade);
			}
		},
		turban: {
			rows: [
				sym(2, 6),
				sym(3, 9),
				sym(4, 11),
				sym(5, 13),
				sym(6, 14),
				sym(7, 14),
				sym(8, 14),
				sym(9, 14),
				sym(10, 14),
				sym(11, 13),
				sym(12, 12)
			],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				for (let y = 4; y <= 10; y += 3) buf.fillRect(19, y, 27, 1, c.shade);
				buf.fillRect(30, 2, 3, 2, c.accent);
			}
		},
		helmet: {
			rows: [
				sym(4, 8),
				sym(5, 10),
				sym(6, 12),
				sym(7, 13),
				sym(8, 14),
				sym(9, 14),
				sym(10, 14),
				sym(11, 14),
				sym(12, 14),
				sym(13, 14),
				{
					y: 14,
					a: -14,
					b: -11
				},
				{
					y: 14,
					a: 11,
					b: 14
				},
				{
					y: 16,
					a: -14,
					b: -11
				},
				{
					y: 16,
					a: 11,
					b: 14
				},
				{
					y: 18,
					a: -14,
					b: -12
				},
				{
					y: 18,
					a: 12,
					b: 14
				},
				{
					y: 20,
					a: -14,
					b: -12
				},
				{
					y: 20,
					a: 12,
					b: 14
				}
			],
			coversHair: true,
			color: () => fixed("#6a7078", "#4a5058", "#4a5058", "#9aa2aa"),
			extra: (buf, c) => {
				buf.fillRect(26, 4, 12, 1, c.lit);
				buf.fillRect(18, 12, 29, 1, c.band);
			}
		},
		hardhat: {
			rows: [
				sym(3, 6),
				sym(4, 9),
				sym(5, 11),
				sym(6, 12),
				sym(7, 13),
				sym(8, 13),
				sym(9, 14),
				sym(10, 14)
			],
			brim: [
				sym(11, 15),
				sym(12, 15),
				sym(13, 14)
			],
			coversHair: true,
			color: () => fixed("#d8c030", "#b0a028", "#b0a028", "#f0d848"),
			extra: (buf, c) => {
				buf.fillRect(31, 3, 2, 8, c.lit);
			}
		},
		headset: {
			rows: [
				{
					y: 6,
					a: -14,
					b: -11
				},
				{
					y: 6,
					a: 11,
					b: 14
				},
				{
					y: 8,
					a: -15,
					b: -11
				},
				{
					y: 8,
					a: 11,
					b: 15
				},
				{
					y: 10,
					a: -16,
					b: -12
				},
				{
					y: 10,
					a: 12,
					b: 16
				},
				{
					y: 12,
					a: -17,
					b: -13
				},
				{
					y: 12,
					a: 13,
					b: 17
				},
				{
					y: 14,
					a: -18,
					b: -14
				},
				{
					y: 14,
					a: 14,
					b: 18
				},
				{
					y: 16,
					a: -18,
					b: -14
				},
				{
					y: 16,
					a: 14,
					b: 18
				},
				{
					y: 18,
					a: -17,
					b: -14
				},
				{
					y: 18,
					a: 14,
					b: 17
				}
			],
			coversHair: false,
			color: () => fixed("#404850", "#2a3038", "#2a3038", "#60c8d8"),
			extra: (buf, c) => {
				for (let x = 20; x <= 44; x++) buf.setPixel(x, 5, c.shade);
				buf.setPixel(47, 16, c.accent);
			}
		},
		goggles_up: {
			rows: [
				{
					y: 10,
					a: -12,
					b: -6
				},
				{
					y: 10,
					a: 6,
					b: 12
				},
				{
					y: 11,
					a: -13,
					b: -5
				},
				{
					y: 11,
					a: 5,
					b: 13
				},
				{
					y: 12,
					a: -13,
					b: -5
				},
				{
					y: 12,
					a: 5,
					b: 13
				},
				{
					y: 13,
					a: -12,
					b: -6
				},
				{
					y: 13,
					a: 6,
					b: 12
				}
			],
			coversHair: false,
			color: () => fixed("#403020", "#2a2016", "#2a2016", "#80c0d0"),
			extra: (buf, c) => {
				buf.fillRect(22, 11, 4, 2, c.accent);
				buf.fillRect(39, 11, 4, 2, c.accent);
				buf.fillRect(27, 11, 11, 1, c.shade);
			}
		},
		visor_hat: {
			rows: [
				sym(9, 12),
				sym(10, 13),
				sym(11, 13)
			],
			brim: [
				sym(12, 14),
				sym(13, 14),
				sym(14, 11)
			],
			coversHair: false,
			color: "cloth"
		},
		bowler: {
			rows: [
				sym(5, 7),
				sym(6, 10),
				sym(7, 11),
				sym(8, 12),
				sym(9, 12),
				sym(10, 12)
			],
			brim: [sym(11, 14), sym(12, 14)],
			band: {
				y: 10,
				hw: 12
			},
			coversHair: true,
			color: "cloth"
		},
		top_hat: {
			rows: [
				sym(0, 6),
				sym(1, 7),
				sym(2, 7),
				sym(3, 7),
				sym(4, 7),
				sym(5, 7),
				sym(6, 8),
				sym(7, 8),
				sym(8, 8),
				sym(9, 9)
			],
			brim: [
				sym(10, 15),
				sym(11, 16),
				sym(12, 15)
			],
			band: {
				y: 8,
				hw: 8
			},
			coversHair: true,
			color: "cloth"
		},
		ushanka: {
			rows: [
				sym(4, 8),
				sym(5, 11),
				sym(6, 13),
				sym(7, 14),
				sym(8, 14),
				sym(9, 14),
				sym(10, 14),
				{
					y: 11,
					a: -16,
					b: -11
				},
				{
					y: 11,
					a: 11,
					b: 16
				},
				{
					y: 12,
					a: -16,
					b: -10
				},
				{
					y: 12,
					a: 10,
					b: 16
				},
				{
					y: 13,
					a: -16,
					b: -10
				},
				{
					y: 13,
					a: 10,
					b: 16
				},
				{
					y: 14,
					a: -15,
					b: -10
				},
				{
					y: 14,
					a: 10,
					b: 15
				},
				{
					y: 15,
					a: -15,
					b: -11
				},
				{
					y: 15,
					a: 11,
					b: 15
				}
			],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(28, 6, 9, 1, c.accent);
				buf.fillRect(17, 13, 4, 1, c.lit);
				buf.fillRect(44, 13, 4, 1, c.lit);
			}
		},
		hijab: {
			rows: [],
			build: (g) => {
				const rows = [];
				const wide = g.hwMax + 3;
				for (let y = 5; y <= 13; y++) {
					const t = (y - 5) / 8;
					rows.push(sym(y, Math.round(5 + (wide - 5) * Math.sqrt(1 - (1 - t) * (1 - t)))));
				}
				const chin = g.headBottom;
				for (let y = 14; y <= chin + 1; y++) {
					let inner = y === 14 ? g.hwMax - 5 : y === 15 ? g.hwMax - 2 : g.hw(Math.min(y, chin)) - 1;
					if (y > chin) inner = 0;
					const outer = wide - (y > chin - 4 ? 1 : 0);
					if (inner <= 0) rows.push(sym(y, outer));
					else rows.push({
						y,
						a: -outer,
						b: -inner
					}, {
						y,
						a: inner,
						b: outer
					});
				}
				for (let y = chin + 2; y <= 49; y++) {
					const t = (y - chin - 2) / Math.max(1, 49 - chin - 2);
					rows.push(sym(y, Math.round(wide - 1 + 4 * t)));
				}
				return rows;
			},
			coversHair: true,
			hidesHair: true,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(23, 14, 19, 1, c.shade);
			}
		},
		headband: {
			rows: [
				sym(12, 13),
				{
					y: 13,
					a: -14,
					b: -11
				},
				{
					y: 13,
					a: 11,
					b: 14
				}
			],
			coversHair: false,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(29, 12, 7, 1, c.accent);
			}
		},
		bicorne: {
			rows: [
				sym(0, 1),
				sym(1, 2),
				sym(2, 3),
				sym(3, 5),
				sym(4, 6),
				sym(5, 7),
				sym(6, 8),
				sym(7, 9),
				sym(8, 10),
				sym(9, 11),
				sym(10, 12),
				sym(11, 13)
			],
			brim: [sym(12, 15)],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				buf.fillRect(CX$5, 1, 1, 11, c.accent);
				buf.fillRect(29, 6, 3, 3, "#e8e4d8");
				buf.setPixel(30, 7, c.band);
			}
		},
		admiral_hat: {
			rows: [
				sym(2, 5),
				sym(3, 9),
				sym(4, 12),
				sym(5, 14),
				sym(6, 15),
				sym(7, 16),
				sym(8, 17),
				sym(9, 18),
				sym(10, 19),
				{
					y: 11,
					a: -20,
					b: -12
				},
				{
					y: 11,
					a: 12,
					b: 20
				},
				{
					y: 12,
					a: -21,
					b: -15
				},
				{
					y: 12,
					a: 15,
					b: 21
				}
			],
			coversHair: true,
			color: () => fixed("#1a1c26", "#12141c", "#d8b048", "#d8b048"),
			extra: (buf, c) => {
				buf.fillRect(21, 10, 23, 1, c.accent);
				for (let i = 0; i < 6; i++) {
					buf.setPixel(20 - i, 10 + (i >> 1), c.accent);
					buf.setPixel(44 + i, 10 + (i >> 1), c.accent);
				}
				buf.fillRect(10, 12, 2, 2, c.accent);
				buf.fillRect(53, 12, 2, 2, c.accent);
				buf.fillRect(28, 1, 9, 1, "#f0f0ea");
				buf.fillRect(25, 2, 15, 1, "#d8d8d0");
				buf.fillRect(31, 5, 3, 4, "#c8c4b8");
				buf.fillRect(CX$5, 4, 1, 6, c.accent);
			}
		},
		captain_cap: {
			rows: [
				sym(5, 11),
				sym(6, 13),
				sym(7, 14),
				sym(8, 14),
				sym(9, 12),
				sym(10, 12),
				sym(11, 12)
			],
			brim: [sym(12, 12), sym(13, 11)],
			band: {
				y: 10,
				hw: 12
			},
			coversHair: true,
			color: () => fixed("#e6e4dc", "#14161c", "#20222a", "#d8b048"),
			extra: (buf, c) => {
				buf.fillRect(31, 9, 3, 2, c.accent);
				buf.setPixel(CX$5, 8, c.accent);
				buf.fillRect(21, 11, 23, 1, darkenColor(c.accent, .15));
				buf.fillRect(19, 8, 28, 1, darkenColor(c.crown, .12));
			}
		},
		kerchief: {
			rows: [
				sym(4, 7),
				sym(5, 10),
				sym(6, 12),
				sym(7, 13),
				sym(8, 13),
				sym(9, 13),
				sym(10, 14),
				sym(11, 14),
				{
					y: 12,
					a: -15,
					b: -12
				},
				{
					y: 12,
					a: 12,
					b: 14
				},
				{
					y: 13,
					a: -17,
					b: -14
				},
				{
					y: 14,
					a: -18,
					b: -15
				},
				{
					y: 15,
					a: -18,
					b: -16
				},
				{
					y: 16,
					a: -17,
					b: -16
				},
				{
					y: 17,
					a: -17,
					b: -16
				}
			],
			coversHair: true,
			color: "cloth",
			extra: (buf, c) => {
				for (let y = 6; y <= 10; y += 2) for (let x = 21 + (y % 4 ? 2 : 0); x <= 43; x += 4) buf.setPixel(x, y, c.accent);
				buf.fillRect(17, 11, 2, 2, c.shade);
				buf.fillRect(19, 11, 27, 1, c.band);
			}
		}
	};
	/** Whether this headwear hides the hair (renderFace/frontHair gate on it). */
	function headwearCoversHair(type) {
		return HEADWEAR[type]?.coversHair ?? false;
	}
	/** Whether this headwear hides every strand (the hair painters are skipped). */
	function headwearHidesHair(type) {
		return HEADWEAR[type]?.hidesHair ?? false;
	}
	/** The cells of the hat being painted: its crown and its brim (two tables, used again for each hat). */
	var CROWN = new PixelSet();
	var BRIM = new PixelSet();
	function paintHeadwear(buf, type, clothingPalette, g) {
		const def = HEADWEAR[type];
		if (!def) return;
		const cloth = {
			primary: clothingPalette.primary,
			secondary: clothingPalette.secondary,
			accent: clothingPalette.accent,
			outline: clothingPalette.outline ?? darkenColor(clothingPalette.primary, .5)
		};
		const C = def.color === "cloth" ? clothColors(cloth) : def.color(cloth);
		const grow = g ? Math.max(-1, Math.min(1, g.hwMax - 13)) : 0;
		const fit = (r) => {
			if (r.a < 0 && r.b > 0) return {
				y: r.y,
				a: r.a - grow,
				b: r.b + grow
			};
			const side = r.a >= 0 ? grow : -grow;
			return {
				y: r.y,
				a: r.a + side,
				b: r.b + side
			};
		};
		const crownRows = def.build && g ? def.build(g) : def.rows.map(fit);
		const brimRows = def.brim?.map(fit);
		const crown = CROWN.clear();
		const brim = BRIM.clear();
		let reach = 1;
		for (const r of crownRows) {
			for (let dx = r.a; dx <= r.b; dx++) crown.add(CX$5 + dx, r.y);
			reach = Math.max(reach, Math.abs(r.a), Math.abs(r.b));
		}
		if (brimRows) for (const r of brimRows) for (let dx = r.a; dx <= r.b; dx++) brim.add(CX$5 + dx, r.y);
		const inCrown = (x, y) => crown.has(x, y);
		const inBrim = (x, y) => brim.has(x, y);
		const inside = (x, y) => inCrown(x, y) || inBrim(x, y);
		if (g && (def.brim || def.coversHair)) for (let x = CX$5 - g.hwMax; x <= CX$5 + g.hwMax; x++) {
			let low = -1;
			for (let y = 30; y >= 0; y--) if (inside(x, y)) {
				low = y;
				break;
			}
			if (low < 9 || low > 16) continue;
			if (g.inside(x, low + 1)) buf.setPixel(x, low + 1, "#200c08", .3);
			if (g.inside(x, low + 2)) buf.setPixel(x, low + 2, "#200c08", .14);
		}
		for (let y = 0; y <= 52; y++) for (let x = 6; x <= 58; x++) {
			if (inside(x, y)) continue;
			if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) buf.setPixel(x, y, C.outline);
		}
		for (const r of crownRows) for (let dx = r.a; dx <= r.b; dx++) {
			const x = CX$5 + dx;
			let depth = 0;
			while (depth < 30 && inCrown(x, r.y - depth - 1)) depth++;
			let c = C.crown;
			if (dx > reach * .45) c = C.shade;
			else if (depth >= 1 && depth <= 2 && dx >= -reach * .8 && dx <= reach * .1) c = C.lit;
			if (!inCrown(x, r.y + 1) && inBrim(x, r.y + 1)) c = C.shade;
			if (!inCrown(x + 1, r.y) && dx > 0) c = C.shade;
			buf.setPixel(x, r.y, c);
		}
		if (brimRows) {
			const under = darkenColor(C.brim, .25);
			for (const r of brimRows) for (let dx = r.a; dx <= r.b; dx++) {
				const x = CX$5 + dx;
				const top = !inside(x, r.y - 1);
				const bottom = !inBrim(x, r.y + 1);
				buf.setPixel(x, r.y, bottom && !top ? under : top && dx < 0 ? lightenColor(C.brim, .12) : C.brim);
			}
		}
		if (def.band) {
			const hw = def.band.hw + grow;
			buf.fillRect(CX$5 - hw, def.band.y, hw * 2 + 1, 1, C.band);
		}
		def.extra?.(buf, C);
	}
	// src/damage/faceDamage.ts
	/** Shared pixel palette (walker applyDamage + PortraitDamage). */
	var FACE_DAMAGE = {
		BLOOD: "#8a1414",
		BLOOD2: "#c02424",
		BRUISE: "#4a2c48",
		BRUISE2: "#6a3a58",
		BLACKEYE: "#241018",
		TORN: "#17171b"
	};
	var L1 = ["cheekCut", "browBruise"];
	var L2 = [
		...L1,
		"socketBruise",
		"cheekWorsen",
		"splitLip",
		"foreheadSwell",
		"collarStain"
	];
	var L3 = [
		...L2,
		"blackEye",
		"cheekSmear",
		"chinNick",
		"tornCloth"
	];
	/** Marks active at a damage level (additive, deterministic). */
	function faceDamageMarks(level) {
		const n = level | 0;
		if (n >= 3) return new Set(L3);
		if (n >= 2) return new Set(L2);
		if (n >= 1) return new Set(L1);
		return /* @__PURE__ */ new Set();
	}
	function hasFaceMark(level, mark) {
		return faceDamageMarks(level).has(mark);
	}
	// src/portrait/layers/PortraitDamage.ts
	var CX$4 = 32;
	var PORTRAIT_SIZE$1 = 64;
	var { BLOOD, BLOOD2, BRUISE, BRUISE2, BLACKEYE, TORN } = FACE_DAMAGE;
	/**
	* Paint face damage. `geom` is derived from the resolved appearance (kept
	* structural so this stays dependency-light). Levels are additive via
	* `hasFaceMark` — the same gates the walker uses.
	*/
	function paintPortraitDamage(buf, level, geom) {
		if (!level) return;
		const { faceTop, faceHeight } = portraitFaceBox(geom.heightRatio);
		const eyeY = Math.floor(faceTop + faceHeight * geom.eyeYFrac);
		const hurtEyeX = CX$4 - Math.floor(geom.eyeSpacing / 2);
		const browY = eyeY - 4;
		const cheekY = eyeY + 5;
		const cheekX = hurtEyeX - 3;
		const mouthY = Math.floor(faceTop + faceHeight * geom.mouthYFrac);
		const chinY = faceTop + faceHeight;
		const px = (x, y, c) => {
			if (x >= 0 && x < PORTRAIT_SIZE$1 && y >= 0 && y < PORTRAIT_SIZE$1) buf.setPixel(x, y, c);
		};
		if (hasFaceMark(level, "cheekCut")) {
			buf.fillRect(cheekX, cheekY, 1, 2, BLOOD2);
			px(cheekX, cheekY + 2, BLOOD);
			px(cheekX + 1, cheekY + 2, BLOOD);
		}
		if (hasFaceMark(level, "browBruise")) {
			buf.fillRect(hurtEyeX - 1, browY, 2, 1, BRUISE);
			px(hurtEyeX + 1, browY, BRUISE2);
		}
		if (hasFaceMark(level, "socketBruise")) {
			px(hurtEyeX - 2, eyeY, BRUISE);
			px(hurtEyeX + 2, eyeY, BRUISE);
			buf.fillRect(hurtEyeX - 1, eyeY + 2, 3, 1, BRUISE2);
			px(hurtEyeX - 2, eyeY + 3, BRUISE);
		}
		if (hasFaceMark(level, "cheekWorsen")) {
			px(cheekX, cheekY + 3, BLOOD);
			px(cheekX + 1, cheekY + 2, BLOOD);
		}
		if (hasFaceMark(level, "splitLip")) buf.fillRect(31, mouthY, 3, 1, BLOOD2);
		if (hasFaceMark(level, "foreheadSwell")) buf.fillRect(hurtEyeX - 1, browY - 2, 3, 1, BRUISE);
		if (hasFaceMark(level, "collarStain")) {
			buf.fillRect(31, chinY + 2, 2, 1, BLOOD2);
			px(31, chinY + 3, BLOOD);
		}
		if (hasFaceMark(level, "blackEye")) {
			buf.fillRect(hurtEyeX - 1, eyeY - 2, 3, 1, BRUISE);
			px(hurtEyeX - 2, eyeY - 1, BRUISE);
			px(hurtEyeX + 2, eyeY - 1, BRUISE);
			px(hurtEyeX - 2, eyeY, BLACKEYE);
			px(hurtEyeX + 2, eyeY, BRUISE);
			buf.fillRect(hurtEyeX - 1, eyeY + 2, 3, 1, BLACKEYE);
			px(hurtEyeX - 2, eyeY + 3, BRUISE);
			px(hurtEyeX + 2, eyeY + 2, BRUISE2);
		}
		if (hasFaceMark(level, "cheekSmear")) {
			buf.fillRect(cheekX, cheekY - 1, 1, 2, BLOOD);
			px(cheekX - 1, cheekY, BLOOD2);
			px(cheekX, cheekY + 1, BLOOD);
		}
		if (hasFaceMark(level, "chinNick")) px(CX$4, mouthY + 2, BLOOD2);
		if (hasFaceMark(level, "tornCloth")) {
			buf.fillRect(30, chinY + 2, 1, 7, TORN);
			buf.fillRect(33, chinY + 3, 1, 6, TORN);
			buf.fillRect(31, chinY + 2, 2, 7, darkenColor(geom.clothOutline, .15));
			buf.fillRect(CX$4, chinY + 4, 1, 4, BLOOD);
			px(CX$4, chinY + 8, BLOOD2);
		}
	}
	/** Adapter used by the generator: build the geometry from a DerivedAppearance. */
	function damageGeomOf(d) {
		return {
			heightRatio: d.faceTemplate.heightRatio,
			eyeYFrac: d.featurePlacement.eyeY,
			eyeSpacing: d.featurePlacement.eyeSpacing,
			noseYFrac: d.featurePlacement.noseY,
			mouthYFrac: d.featurePlacement.mouthY,
			clothOutline: d.clothingPalette.outline ?? darkenColor(d.clothingPalette.primary, .5)
		};
	}
	// src/portrait/layers/PortraitHair.ts
	var CX$3 = 32;
	var cap = (y, hw) => ({
		y,
		a: -hw,
		b: hw
	});
	var span$1 = (y, a, b) => ({
		y,
		a,
		b
	});
	/** Left + right columns at one y. */
	var fall = (y, outer, inner) => [span$1(y, -outer, -inner), span$1(y, inner, outer)];
	/** Rows y0..y1 at a fixed half-width. */
	var block = (y0, y1, hw) => {
		const rows = [];
		for (let y = y0; y <= y1; y++) rows.push(cap(y, hw));
		return rows;
	};
	/** Quarter-ellipse dome from a narrow top row to the full rim. */
	function dome(topY, rimY, peakHw, rimHw) {
		const rows = [];
		const h = rimY - topY;
		for (let y = topY; y <= rimY; y++) {
			const t = h <= 0 ? 1 : (y - topY) / h;
			const ease = Math.sqrt(1 - (1 - t) * (1 - t));
			rows.push(cap(y, Math.round(peakHw + (rimHw - peakHw) * ease)));
		}
		return rows;
	}
	function sideFall(y0, y1, outer0, inner0, outer1, inner1) {
		const rows = [];
		const h = y1 - y0;
		for (let y = y0; y <= y1; y++) {
			const t = h <= 0 ? 1 : (y - y0) / h;
			rows.push(...fall(y, Math.round(outer0 + (outer1 - outer0) * t), Math.round(inner0 + (inner1 - inner0) * t)));
		}
		return rows;
	}
	/** A spike: a triangle rising from baseY to tipY around column c. */
	function spike(c, tipY, baseY, baseHw) {
		const rows = [];
		for (let y = tipY; y <= baseY; y++) {
			const hw = Math.round((y - tipY) / Math.max(1, baseY - tipY) * baseHw);
			rows.push(span$1(y, c - hw, c + hw));
		}
		return rows;
	}
	var HAT_LINE = 14;
	/** Hair silhouettes are authored for this skull half-width, then scaled. */
	var REF_HW = 13;
	var SIDE_PART = [
		span$1(16, -15, 2),
		span$1(16, 7, 15),
		span$1(17, -15, -3),
		span$1(17, 10, 15),
		span$1(18, -15, -8),
		span$1(18, 12, 15),
		span$1(19, -15, -12),
		span$1(19, 13, 15)
	];
	var CENTRE_PART = [
		span$1(16, -15, -2),
		span$1(16, 2, 15),
		span$1(17, -15, -5),
		span$1(17, 5, 15),
		span$1(18, -15, -8),
		span$1(18, 8, 15),
		span$1(19, -15, -11),
		span$1(19, 11, 15)
	];
	var SHORT_SIDES = [
		...fall(20, 15, 13),
		...fall(21, 15, 14),
		...fall(22, 14, 14)
	];
	var CAP = dome(7, 15, 5, 15);
	var TALL_CAP = dome(6, 15, 5, 15);
	var SCALP = [
		...block(8, 15, 16),
		...fall(16, 16, 5),
		...fall(17, 16, 8),
		...fall(18, 16, 10),
		...fall(19, 16, 11),
		...fall(20, 16, 12),
		...fall(21, 16, 12)
	];
	var HAIR = {
		bald: {
			back: [],
			crown: [],
			front: [],
			coversEars: false
		},
		shaved: {
			back: [],
			crown: [],
			front: [],
			film: {
				rows: SCALP.filter((r) => r.y <= 18),
				alpha: .28
			},
			coversEars: false
		},
		buzz: {
			back: [],
			crown: [],
			front: [],
			film: {
				rows: SCALP,
				alpha: .6
			},
			coversEars: false
		},
		short: {
			back: [],
			crown: [...CAP, ...SIDE_PART],
			front: SHORT_SIDES,
			coversEars: false
		},
		medium: {
			back: [],
			crown: [...TALL_CAP, ...CENTRE_PART],
			front: [
				...sideFall(20, 29, 15, 12, 16, 12),
				...fall(30, 16, 12),
				...fall(31, 16, 13),
				...fall(32, 15, 13),
				...fall(33, 14, 13)
			],
			coversEars: true
		},
		long: {
			back: [
				...sideFall(12, 30, 15, 0, 17, 0),
				...sideFall(31, 42, 17, 0, 17, 0),
				...sideFall(43, 47, 17, 0, 14, 0)
			],
			crown: [...TALL_CAP, ...CENTRE_PART],
			front: [
				...sideFall(20, 34, 15, 12, 16, 12),
				...sideFall(35, 40, 16, 12, 15, 13),
				...fall(41, 15, 14)
			],
			coversEars: true
		},
		ponytail: {
			back: [
				span$1(6, 11, 15),
				span$1(7, 10, 17),
				span$1(8, 10, 18),
				span$1(9, 11, 19),
				span$1(10, 13, 19),
				span$1(11, 14, 20),
				...Array.from({ length: 19 }, (_, i) => span$1(12 + i, 15, 20)),
				...Array.from({ length: 6 }, (_, i) => span$1(31 + i, 15, 19)),
				...Array.from({ length: 4 }, (_, i) => span$1(37 + i, 15, 18)),
				span$1(41, 16, 18),
				span$1(42, 16, 17),
				span$1(43, 16, 17)
			],
			crown: [
				...dome(7, 13, 6, 14),
				cap(14, 14),
				span$1(15, -14, -6),
				span$1(15, 6, 14),
				span$1(16, -14, -10),
				span$1(16, 10, 14)
			],
			front: [
				...fall(17, 14, 13),
				...fall(18, 14, 13),
				...fall(19, 14, 14),
				...fall(20, 14, 14)
			],
			coversEars: false,
			texture: "smooth"
		},
		mohawk: {
			back: [],
			crown: [
				cap(2, 1),
				cap(3, 2),
				...block(4, 15, 3),
				cap(16, 2),
				cap(17, 1)
			],
			front: [],
			film: {
				rows: SCALP.filter((r) => r.y <= 19),
				alpha: .25
			},
			coversEars: false
		},
		slicked: {
			back: [],
			crown: [
				...dome(8, 13, 7, 14),
				cap(14, 14),
				span$1(15, -14, -7),
				span$1(15, -2, 2),
				span$1(15, 7, 14),
				span$1(16, -14, -11),
				span$1(16, 11, 14)
			],
			front: [
				...fall(17, 14, 13),
				...fall(18, 14, 13),
				...fall(19, 14, 14),
				...fall(20, 14, 14)
			],
			coversEars: false,
			texture: "smooth"
		},
		spiky: {
			back: [],
			crown: [
				...dome(8, 13, 7, 15),
				...block(14, 15, 15),
				...spike(-10, 5, 9, 2),
				...spike(-5, 3, 8, 2),
				...spike(0, 2, 8, 2),
				...spike(5, 3, 8, 2),
				...spike(10, 5, 9, 2),
				span$1(16, -15, -9),
				span$1(16, -6, -2),
				span$1(16, 1, 4),
				span$1(16, 8, 15),
				span$1(17, -15, -11),
				span$1(17, -5, -4),
				span$1(17, 2, 2),
				span$1(17, 10, 15),
				span$1(18, -15, -13),
				span$1(18, 13, 15)
			],
			front: [...fall(19, 15, 13), ...fall(20, 15, 14)],
			coversEars: false
		},
		curly: {
			back: [],
			crown: [
				...dome(6, 13, 7, 16),
				...block(14, 15, 16),
				span$1(5, -5, -2),
				span$1(5, 2, 6),
				span$1(4, 3, 5),
				span$1(6, -10, -8),
				span$1(7, -13, -12),
				span$1(7, 12, 13),
				span$1(16, -16, -3),
				span$1(16, 0, 4),
				span$1(16, 7, 16),
				span$1(17, -16, -6),
				span$1(17, 1, 3),
				span$1(17, 9, 16),
				span$1(18, -16, -10),
				span$1(18, 11, 16)
			],
			front: [
				...fall(19, 17, 12),
				...fall(20, 16, 13),
				...fall(21, 17, 13),
				...fall(22, 17, 13),
				...fall(23, 16, 13),
				...fall(24, 17, 13),
				...fall(25, 17, 13),
				...fall(26, 16, 13),
				...fall(27, 15, 13)
			],
			coversEars: true,
			texture: "curly"
		},
		afro: {
			back: [],
			crown: Array.from({ length: 15 }, (_, i) => {
				const y = 2 + i;
				const k = (y - 12) / 10.5;
				return cap(y, Math.round(20 * Math.sqrt(1 - k * k)));
			}),
			front: [
				...fall(17, 18, 4),
				...fall(18, 17, 8),
				...fall(19, 16, 11),
				...fall(20, 15, 13),
				...fall(21, 14, 13)
			],
			coversEars: true,
			texture: "curly"
		},
		undercut: {
			back: [],
			crown: [
				...dome(6, 12, 6, 13),
				span$1(13, -13, 14),
				span$1(14, -13, 14),
				span$1(15, -12, 15),
				span$1(16, -6, 15),
				span$1(17, 0, 15),
				span$1(18, 6, 15),
				span$1(19, 11, 15)
			],
			front: [span$1(20, 13, 15), span$1(21, 14, 15)],
			film: {
				rows: SCALP.filter((r) => r.y >= 12),
				alpha: .4
			},
			coversEars: false,
			texture: "smooth"
		},
		wavy: {
			back: [],
			crown: [
				...TALL_CAP,
				span$1(16, -15, -6),
				span$1(16, -1, 15),
				span$1(17, -15, -9),
				span$1(17, 4, 15),
				span$1(18, -15, -12),
				span$1(18, 9, 15),
				span$1(19, -15, -13),
				span$1(19, 12, 15)
			],
			front: [
				...fall(20, 16, 13),
				...fall(21, 17, 12),
				...fall(22, 17, 12),
				...fall(23, 16, 13),
				...fall(24, 15, 13),
				...fall(25, 16, 12),
				...fall(26, 17, 12),
				...fall(27, 17, 12),
				...fall(28, 16, 13),
				...fall(29, 15, 13),
				...fall(30, 16, 13),
				...fall(31, 16, 14)
			],
			coversEars: true
		},
		bob: {
			back: [],
			crown: [
				...TALL_CAP,
				cap(16, 15),
				cap(17, 15),
				span$1(18, -15, -7),
				span$1(18, -5, 1),
				span$1(18, 3, 15),
				span$1(19, -15, -12),
				span$1(19, 12, 15)
			],
			front: [
				...sideFall(20, 32, 15, 12, 16, 12),
				...fall(33, 16, 12),
				...fall(34, 15, 12),
				...fall(35, 14, 13)
			],
			coversEars: true,
			texture: "smooth"
		},
		bun: {
			back: [],
			crown: [
				cap(1, 3),
				cap(2, 5),
				cap(3, 6),
				cap(4, 6),
				cap(5, 6),
				cap(6, 5),
				cap(7, 4),
				...dome(8, 13, 7, 14),
				cap(14, 14),
				span$1(15, -14, -9),
				span$1(15, 9, 14),
				span$1(16, -14, -12),
				span$1(16, 12, 14)
			],
			front: [
				...fall(17, 14, 13),
				...fall(18, 14, 13),
				...fall(19, 14, 14),
				...fall(20, 14, 14)
			],
			coversEars: false,
			texture: "smooth"
		},
		mullet: {
			back: [
				...sideFall(16, 30, 14, 0, 15, 0),
				...sideFall(31, 42, 15, 0, 15, 0),
				...sideFall(43, 47, 15, 0, 12, 0)
			],
			crown: [...CAP, ...SIDE_PART],
			front: SHORT_SIDES,
			coversEars: false
		},
		pigtails: {
			back: [
				...fall(18, 17, 14),
				...fall(19, 19, 14),
				...fall(20, 19, 14),
				...fall(21, 19, 14),
				...fall(22, 18, 15),
				...sideFall(23, 34, 20, 14, 20, 14),
				...sideFall(35, 38, 19, 15, 19, 15),
				...fall(39, 18, 16),
				...fall(40, 18, 16),
				...fall(41, 17, 16)
			],
			crown: [...CAP, ...CENTRE_PART],
			front: [...fall(20, 15, 13), ...fall(21, 15, 14)],
			coversEars: false
		},
		coils: {
			back: [],
			crown: [
				...dome(7, 15, 6, 15),
				span$1(6, -4, -2),
				span$1(6, 2, 5),
				span$1(16, -15, -7),
				span$1(16, 7, 15),
				span$1(17, -15, -11),
				span$1(17, 11, 15)
			],
			front: [
				...fall(18, 15, 13),
				...fall(19, 15, 13),
				...fall(20, 14, 13)
			],
			coversEars: false,
			texture: "coil"
		},
		locs: {
			back: [...sideFall(14, 44, 16, 0, 17, 0), ...sideFall(45, 47, 17, 0, 15, 0)],
			crown: [
				...dome(6, 15, 5, 15),
				span$1(16, -15, -3),
				span$1(16, 3, 15),
				span$1(17, -15, -7),
				span$1(17, 7, 15)
			],
			front: [
				...sideFall(18, 38, 16, 12, 17, 13),
				...fall(39, 17, 14),
				...fall(40, 16, 14)
			],
			coversEars: true,
			texture: "locs"
		},
		braids: {
			back: sideFall(14, 47, 15, 0, 16, 0),
			crown: [
				...dome(7, 15, 5, 14),
				span$1(16, -14, -9),
				span$1(16, 9, 14)
			],
			front: sideFall(17, 46, 15, 12, 16, 13),
			coversEars: true,
			texture: "braid"
		},
		cornrows: {
			back: [],
			crown: [
				...dome(9, 15, 6, 14),
				span$1(16, -14, -10),
				span$1(16, 10, 14)
			],
			front: [...fall(17, 14, 13), ...fall(18, 14, 13)],
			coversEars: false,
			texture: "rows"
		},
		pixie: {
			back: [],
			crown: [
				...CAP,
				span$1(16, -15, 6),
				span$1(16, 10, 15),
				span$1(17, -15, 1),
				span$1(17, 12, 15),
				span$1(18, -15, -4),
				span$1(18, 13, 15),
				span$1(19, -15, -9),
				span$1(19, 13, 15),
				span$1(20, -15, -12)
			],
			front: [
				span$1(21, -15, -13),
				span$1(22, -15, -13),
				span$1(23, -15, -14),
				span$1(24, -14, -14),
				span$1(20, 13, 15),
				span$1(21, 14, 15),
				span$1(22, 14, 14)
			],
			coversEars: false,
			texture: "smooth"
		},
		long_bangs: {
			back: [
				...sideFall(12, 30, 15, 0, 17, 0),
				...sideFall(31, 42, 17, 0, 17, 0),
				...sideFall(43, 47, 17, 0, 14, 0)
			],
			crown: [
				...TALL_CAP,
				cap(16, 15),
				span$1(17, -15, -6),
				span$1(17, -4, 3),
				span$1(17, 5, 15),
				span$1(18, -15, -11),
				span$1(18, -3, -2),
				span$1(18, 11, 15)
			],
			front: [
				...sideFall(19, 34, 15, 12, 16, 12),
				...sideFall(35, 42, 16, 12, 15, 13),
				...fall(43, 15, 14)
			],
			coversEars: true
		},
		long_wavy: {
			back: [
				...sideFall(12, 30, 16, 0, 18, 0),
				...sideFall(31, 43, 18, 0, 18, 0),
				...sideFall(44, 47, 18, 0, 15, 0)
			],
			crown: [
				...TALL_CAP,
				span$1(16, -15, -6),
				span$1(16, -1, 15),
				span$1(17, -15, -9),
				span$1(17, 4, 15),
				span$1(18, -15, -12),
				span$1(18, 9, 15),
				span$1(19, -15, -13),
				span$1(19, 12, 15)
			],
			front: Array.from({ length: 23 }, (_, i) => fall(20 + i, [
				16,
				17,
				18,
				18,
				17,
				16
			][i % 6], i % 6 < 3 ? 12 : 13)).flat(),
			coversEars: true
		},
		curly_long: {
			back: [...sideFall(12, 40, 17, 0, 19, 0), ...sideFall(41, 46, 19, 0, 16, 0)],
			crown: [
				...dome(5, 15, 6, 17),
				span$1(4, -5, -2),
				span$1(4, 3, 6),
				span$1(5, -9, -7),
				span$1(5, 8, 10),
				span$1(16, -17, -3),
				span$1(16, 0, 4),
				span$1(16, 7, 17),
				span$1(17, -17, -6),
				span$1(17, 9, 17),
				span$1(18, -17, -10),
				span$1(18, 11, 17)
			],
			front: Array.from({ length: 22 }, (_, i) => fall(19 + i, i % 4 < 2 ? 19 : 18, i % 5 === 0 ? 13 : 12)).flat(),
			coversEars: true,
			texture: "curly"
		},
		space_buns: {
			back: [],
			crown: [
				...CAP,
				...CENTRE_PART,
				...[
					2,
					3,
					4,
					4,
					4,
					3,
					2
				].flatMap((hw, i) => [span$1(1 + i, -10 - hw, -10 + hw), span$1(1 + i, 10 - hw, 10 + hw)])
			],
			front: [
				...fall(20, 15, 13),
				...fall(21, 15, 14),
				...fall(22, 15, 14),
				...fall(23, 14, 14)
			],
			coversEars: false,
			texture: "smooth"
		},
		side_braid: {
			back: [],
			crown: [...TALL_CAP, ...SIDE_PART],
			front: [
				span$1(20, -15, -13),
				span$1(21, -15, -14),
				span$1(22, -14, -14),
				...Array.from({ length: 11 }, (_, i) => span$1(20 + i, 12, 16)),
				...Array.from({ length: 6 }, (_, i) => span$1(31 + i, 11, 16)),
				...Array.from({ length: 8 }, (_, i) => span$1(37 + i, 10, 15)),
				span$1(45, 11, 14),
				span$1(46, 11, 13),
				span$1(47, 12, 13)
			],
			coversEars: false,
			texture: "smooth",
			fallTexture: "braid"
		},
		pompadour: {
			back: [],
			crown: [
				cap(2, 5),
				cap(3, 8),
				cap(4, 10),
				cap(5, 11),
				cap(6, 12),
				cap(7, 13),
				cap(8, 13),
				...block(9, 15, 14),
				span$1(16, -14, -10),
				span$1(16, 10, 14)
			],
			front: [
				...fall(17, 14, 13),
				...fall(18, 14, 13),
				...fall(19, 14, 14),
				...fall(20, 14, 14)
			],
			coversEars: false,
			texture: "smooth"
		}
	};
	function defOf(style) {
		return HAIR[style] ?? HAIR.short;
	}
	function hairCoversEars(style) {
		return defOf(style).coversEars;
	}
	function scaleRows(rows, hwMax) {
		if (rows.length === 0 || hwMax === REF_HW) return rows;
		const s = hwMax / REF_HW;
		const out = [];
		for (const r of rows) {
			const a = Math.round(r.a * s);
			const b = Math.round(r.b * s);
			if (a <= b) out.push({
				y: r.y,
				a,
				b
			});
		}
		return out;
	}
	function hash2$2(x, y) {
		let h = x * 374761393 + y * 668265263 | 0;
		h = Math.imul(h ^ h >>> 13, 1274126177);
		return ((h ^ h >>> 16) >>> 0) / 4294967296;
	}
	/** The cells of the mass being painted (one table, used again for each mass). */
	var MASS = new PixelSet();
	function paintMass(buf, rows, pal, texture, behind, g) {
		if (rows.length === 0) return;
		const set = MASS.clear();
		let extent = 1;
		for (const r of rows) {
			for (let dx = r.a; dx <= r.b; dx++) set.add(CX$3 + dx, r.y);
			extent = Math.max(extent, Math.abs(r.a), Math.abs(r.b));
		}
		const inside = (x, y) => set.has(x, y);
		const ramp = behind ? [
			pal.base,
			pal.shadow,
			blendColors(pal.shadow, pal.outline, .55),
			pal.outline
		] : [
			pal.highlight,
			pal.base,
			pal.shadow,
			pal.outline
		];
		for (const r of rows) for (let dx = r.a; dx <= r.b; dx++) {
			const x = CX$3 + dx;
			const y = r.y;
			let depth = 0;
			while (depth < 40 && inside(x, y - depth - 1)) depth++;
			let below = 0;
			while (below < 40 && inside(x, y + below + 1)) below++;
			const tall = depth + below + 1;
			const openRight = !inside(x + 1, y);
			const openLeft = !inside(x - 1, y);
			const openDown = below === 0;
			const faceDown = openDown && g.inside(x, y + 1);
			const faceSide = dx < 0 && openRight && g.inside(x + 1, y) || dx > 0 && openLeft && g.inside(x - 1, y);
			let tone = 1;
			if (texture === "curly") {
				const c = hash2$2(x >> 1, y + (x >> 1) >> 1);
				if (c < .3) tone = 2;
				else if (c > .78 && dx < extent * .3) tone = 0;
			} else if (texture === "coil") {
				const c = hash2$2(x, y);
				if (c < .34) tone = 2;
				else if (c > .82 && dx < extent * .3 && !behind) tone = 0;
			} else if (texture === "locs" || texture === "braid") {
				const col = (x % 3 + 3) % 3;
				if (depth >= 4 || tall < 8) {
					if (col === 2) tone = 3;
					else if (texture === "braid") tone = (y + col) % 2 === 0 ? 2 : 1;
					else tone = y % 4 === col ? 2 : 1;
					if (tone === 1 && col === 0 && dx < 0 && !behind && y % 4 === 2) tone = 0;
				} else if (depth === 2 && dx >= -extent * .7 && dx <= extent * .2 && !behind) tone = 0;
				else if (col === 2 && depth >= 1) tone = 2;
			} else if (texture === "rows") {
				const col = (x % 3 + 3) % 3;
				tone = col === 0 ? 3 : (y + col) % 2 === 0 ? 2 : 1;
			} else {
				const strand = hash2$2(x, 7) < .3;
				if (texture === "straight" && depth >= 6 && strand) tone = 2;
				const wide = depth === 2 && dx >= -extent * .75 && dx <= extent * .3;
				const narrow = depth === 3 && dx >= -extent * .5 && dx <= extent * (texture === "smooth" ? .2 : 0);
				if (!behind && tall >= 6 && (wide || narrow)) tone = 0;
			}
			if (dx > extent * .55 && tone < 2) tone = tone === 0 ? 1 : 2;
			if (faceDown || faceSide) tone = 2;
			if (openRight && dx > 0 && !faceSide || openDown && !faceDown) tone = 3;
			if (openLeft && dx < 0 && !faceSide && y > 12) tone = Math.max(tone, 2);
			buf.setPixel(x, y, ramp[tone]);
		}
		if (!behind) for (const r of rows) for (let dx = r.a; dx <= r.b; dx++) {
			const x = CX$3 + dx;
			if (!inside(x, r.y + 1) && g.inside(x, r.y + 1) && g.inside(x, r.y + 2)) buf.setPixel(x, r.y + 1, "#200c08", .2);
		}
	}
	function paintFilm(buf, rows, pal, alpha, g) {
		for (const r of rows) for (let dx = r.a; dx <= r.b; dx++) {
			const x = CX$3 + dx;
			if (!g.inside(x, r.y)) continue;
			const fade = !g.inside(x, r.y + 1) || !rows.some((o) => o.y === r.y + 1 && dx >= o.a && dx <= o.b);
			buf.setPixel(x, r.y, pal.shadow, hash2$2(x, r.y) < .12 ? alpha * .55 : fade ? alpha * .6 : alpha);
		}
	}
	/** Back-of-head mass (tails, long fall). Drawn before the face. */
	function paintHairBack(buf, style, pal, g) {
		const def = defOf(style);
		paintMass(buf, scaleRows(def.back, g.hwMax), pal, def.fallTexture ?? def.texture ?? "straight", true, g);
	}
	/** Scalp film, then the sides, then the cap on top. */
	function paintHairFront(buf, style, pal, hatCovers, g) {
		const def = defOf(style);
		const texture = def.texture ?? "straight";
		const tuft = 11;
		const underHat = (rows) => {
			const out = [];
			for (const r of rows) {
				if (r.y < HAT_LINE) continue;
				if (r.a <= -11) out.push(span$1(r.y, r.a, Math.min(r.b, -11)));
				if (r.b >= tuft) out.push(span$1(r.y, Math.max(r.a, tuft), r.b));
			}
			return out;
		};
		if (def.film) paintFilm(buf, scaleRows(hatCovers ? underHat(def.film.rows) : def.film.rows, g.hwMax), pal, def.film.alpha, g);
		const crown = hatCovers ? underHat(def.crown) : def.crown;
		if (def.fallTexture) {
			paintMass(buf, scaleRows(def.front, g.hwMax), pal, def.fallTexture, false, g);
			paintMass(buf, scaleRows(crown, g.hwMax), pal, texture, false, g);
		} else paintMass(buf, scaleRows([...def.front, ...crown], g.hwMax), pal, texture, false, g);
	}
	// src/portrait/layers/PortraitFacialHair.ts
	var CX$2 = 32;
	var span = (y, a, b) => ({
		y,
		a,
		b
	});
	function hash2$1(x, y, seed) {
		return (x * 374761393 + y * 668265263 + seed & 2147483647) / 2147483647;
	}
	/** Jaw half-width on row y; rows just under the chin keep the chin's width. */
	function jawAt(g, y) {
		if (y > g.headBottom) return Math.max(1, g.hw(g.headBottom) - (y - g.headBottom));
		return g.hw(y);
	}
	function paintSolid(buf, rows, pal, g, seed) {
		const set = /* @__PURE__ */ new Set();
		const key = (x, y) => y << 7 | x & 127;
		const clipped = [];
		for (const r of rows) {
			const j = jawAt(g, r.y);
			const a = Math.max(r.a, -j);
			const b = Math.min(r.b, j);
			if (a > b) continue;
			clipped.push(span(r.y, a, b));
			for (let dx = a; dx <= b; dx++) set.add(key(CX$2 + dx, r.y));
		}
		const inside = (x, y) => set.has(key(x, y));
		for (const r of clipped) for (let dx = r.a; dx <= r.b; dx++) {
			const x = CX$2 + dx;
			const h = hash2$1(x, r.y, seed);
			let c = pal.base;
			if (!inside(x, r.y + 1) || dx > 0 && !inside(x + 1, r.y)) c = pal.shadow;
			else if (dx > jawAt(g, r.y) * .55) c = pal.shadow;
			else if (h < .1 && inside(x, r.y - 1)) c = pal.shadow;
			else if (!inside(x, r.y - 1) && dx < 0 && inside(x, r.y + 2)) c = pal.highlight;
			buf.setPixel(x, r.y, c);
		}
	}
	function paintFacialHair(buf, type, hair, skin, seed, g, anchors) {
		const chin = g.headBottom;
		const mouth = anchors.mouthY;
		const nose = anchors.noseY;
		const lipHw = anchors.mouthHw + 1;
		const solid = (rows) => paintSolid(buf, rows, hair, g, seed);
		const moustache = (reach) => [
			span(nose + 1, -reach + 1, -1),
			span(nose + 1, 1, reach - 1),
			span(nose + 2, -reach, -1),
			span(nose + 2, 1, reach),
			span(nose + 3, -reach, -reach + 2),
			span(nose + 3, reach - 2, reach)
		];
		const chinTuft = (hw) => {
			const rows = [];
			for (let y = mouth + 2; y <= chin + 1; y++) {
				const fromEnd = chin + 1 - y;
				rows.push(span(y, -Math.min(hw, fromEnd + 2), Math.min(hw, fromEnd + 2)));
			}
			return rows;
		};
		switch (type) {
			case "stubble":
				for (let y = nose + 1; y <= chin; y++) {
					const j = jawAt(g, y);
					for (let dx = -j; dx <= j; dx++) {
						if (y >= mouth - 1 && y <= mouth + 1 && Math.abs(dx) <= lipHw) continue;
						if (y < mouth - 1 && Math.abs(dx) < j - 3 && Math.abs(dx) > lipHw + 1) continue;
						const h = hash2$1(CX$2 + dx, y, seed);
						if (h > .6) continue;
						buf.setPixel(CX$2 + dx, y, hair.shadow, h < .2 ? .42 : .26);
					}
				}
				return;
			case "goatee":
				solid(chinTuft(4));
				return;
			case "mustache":
				solid(moustache(6));
				return;
			case "full_beard": {
				const rows = [];
				for (let y = anchors.eyeY + 2; y <= chin + 2; y++) {
					const j = jawAt(g, y);
					if (y <= nose) rows.push(span(y, -j, -j + 2), span(y, j - 2, j));
					else if (y >= mouth - 1 && y <= mouth + 1) rows.push(span(y, -j, -lipHw - 1), span(y, lipHw + 1, j));
					else if (y < mouth - 1) {
						const inner = Math.max(1, j - 3 - (y - nose) * 3);
						rows.push(span(y, -j, -inner), span(y, inner, j));
					} else rows.push(span(y, -j, j));
				}
				solid(rows);
				return;
			}
			case "mutton_chops": {
				const rows = [];
				for (let y = anchors.eyeY + 1; y <= chin - 2; y++) {
					const j = jawAt(g, y);
					const thick = y > nose ? 4 : y > anchors.eyeY + 3 ? 3 : 2;
					rows.push(span(y, -j, -j + thick - 1), span(y, j - thick + 1, j));
				}
				solid(rows);
				return;
			}
			case "soul_patch":
				solid([
					span(mouth + 2, -1, 1),
					span(mouth + 3, -1, 1),
					span(mouth + 4, 0, 0)
				]);
				return;
			case "van_dyke":
				solid([...moustache(5), ...chinTuft(2)]);
				return;
			case "handlebar":
				solid([
					span(nose, -8, -7),
					span(nose, 7, 8),
					span(nose + 1, -8, -6),
					span(nose + 1, 6, 8),
					span(nose + 2, -7, -1),
					span(nose + 2, 1, 7),
					span(nose + 3, -6, -1),
					span(nose + 3, 1, 6)
				]);
				return;
			case "chinstrap": {
				const rows = [];
				for (let y = anchors.eyeY + 2; y <= chin + 1; y++) {
					const j = jawAt(g, y);
					if (y >= chin - 1) rows.push(span(y, -j, j));
					else rows.push(span(y, -j, -j + 1), span(y, j - 1, j));
				}
				solid(rows);
				return;
			}
			default: return;
		}
	}
	// src/portrait/layers/PortraitHead.ts
	var CX$1 = 32;
	var JAWS = {
		round: {
			start: .56,
			chin: .58,
			pow: 2.2,
			cut: 2
		},
		square: {
			start: .62,
			chin: .7,
			pow: 2.3,
			cut: 2
		},
		pointed: {
			start: .44,
			chin: .36,
			pow: 1.5,
			cut: 1
		},
		oval: {
			start: .5,
			chin: .46,
			pow: 1.9,
			cut: 2
		}
	};
	/** Hair styles that leave the scalp showing: the skull is drawn a row taller. */
	function showsScalp(hairStyle) {
		return hairStyle === "bald" || hairStyle === "shaved" || hairStyle === "mohawk" || hairStyle === "buzz";
	}
	function headGeomOf(template, scalp) {
		const headWidth = Math.floor(64 * template.widthRatio * .65);
		const hwMax = Math.max(8, Math.floor(headWidth / 2));
		const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
		const headBottom = faceTop + faceHeight;
		const headTop = scalp ? 9 : 10;
		const domeEnd = faceTop + 3;
		const jaw = JAWS[template.jawCurve] ?? JAWS.oval;
		const rows = [];
		for (let y = headTop; y <= headBottom; y++) {
			let f;
			if (y < domeEnd) {
				const u = (y - headTop) / (domeEnd - headTop);
				f = .42 + .58 * Math.sqrt(1 - (1 - u) * (1 - u));
			} else {
				const t = (y - faceTop) / faceHeight;
				if (t <= jaw.start) f = 1;
				else {
					const v = (t - jaw.start) / (1 - jaw.start);
					f = 1 - (1 - jaw.chin) * Math.pow(v, jaw.pow);
				}
			}
			let hw = Math.round(hwMax * f);
			if (y === headBottom) hw = Math.max(2, hw - jaw.cut);
			rows.push(hw);
		}
		const hw = (y) => y < headTop || y > headBottom ? -1 : rows[y - headTop];
		return {
			headTop,
			faceTop,
			faceHeight,
			headBottom,
			hwMax,
			hw,
			inside: (x, y) => Math.abs(x - CX$1) <= hw(y)
		};
	}
	function faceAnchorsOf(template, placement) {
		const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
		return {
			eyeY: Math.floor(faceTop + faceHeight * placement.eyeY),
			eyeDx: Math.floor(placement.eyeSpacing / 2),
			noseY: Math.floor(faceTop + faceHeight * placement.noseY),
			mouthY: Math.floor(faceTop + faceHeight * placement.mouthY),
			mouthHw: Math.min(3, Math.max(1, Math.floor(placement.mouthWidth / 2)))
		};
	}
	var TONES = [
		"highlight",
		"base",
		"shadow",
		"deep"
	];
	function skinTone(g, dx, y, lightX, scalp) {
		const hw = g.hw(y);
		const nx = hw > 0 ? dx / hw : 0;
		const t = (y - g.faceTop) / g.faceHeight;
		const dark = lightX <= 0 ? 1 : -1;
		const strength = Math.min(1, Math.abs(lightX) / .5);
		const s = nx * dark;
		let tone = 1;
		if (s > .92 - .14 * strength) tone = 2;
		if (-s > .9 && t > .42) tone = 2;
		if (y >= g.headBottom - 1) tone = tone === 2 ? 3 : 2;
		if (tone !== 1) return tone;
		const hx = -dark * g.hwMax * .3;
		const hy = scalp ? g.headTop + 3 : g.faceTop + 3;
		const ex = (dx - hx) / (g.hwMax * .42);
		const ey = (y - hy) / (scalp ? 2.3 : 1.6);
		if (ex * ex + ey * ey <= 1) return 0;
		return 1;
	}
	function paintHead(buf, g, skin, scalp, lightX = -.5) {
		for (let y = g.headTop; y <= g.headBottom; y++) {
			const hw = g.hw(y);
			for (let dx = -hw; dx <= hw; dx++) buf.setPixel(CX$1 + dx, y, skin[TONES[skinTone(g, dx, y, lightX, scalp)]]);
		}
		const lit = lightX <= 0 ? -1 : 1;
		const mid = g.faceTop + g.faceHeight * .6;
		for (let y = g.headTop - 1; y <= g.headBottom + 1; y++) for (let x = CX$1 - g.hwMax - 1; x <= CX$1 + g.hwMax + 1; x++) {
			if (g.inside(x, y)) continue;
			if (!(g.inside(x - 1, y) || g.inside(x + 1, y) || g.inside(x, y - 1) || g.inside(x, y + 1))) continue;
			const soft = (x - CX$1) * lit > 0 && y < mid;
			buf.setPixel(x, y, soft ? skin.deep : skin.outline);
		}
	}
	/**
	* Lines of an older face: a crease from each side of the nose toward the
	* mouth, a fold under each eye, crow's feet and two short lines on the brow.
	* All in the skin shadow tone, and clear of the eye beds and the mouth.
	*/
	function paintAgeLines(buf, g, a, skin) {
		for (const side of [-1, 1]) {
			const ex = CX$1 + side * a.eyeDx;
			buf.fillRect(ex - 1, a.eyeY + 3, 3, 1, skin.shadow);
			if (g.inside(ex + side * 4, a.eyeY + 1)) buf.setPixel(ex + side * 4, a.eyeY + 1, skin.shadow);
			for (let i = 0; i < 3; i++) buf.setPixel(CX$1 + side * (3 + (i > 0 ? 1 : 0)), a.noseY + i, skin.shadow);
		}
		buf.fillRect(27, a.eyeY - 6, 4, 1, skin.shadow);
		buf.fillRect(33, a.eyeY - 6, 5, 1, skin.shadow);
	}
	/** Freckles across the nose and cheeks, a mole on the cheek, or a beauty mark by the mouth. */
	function paintSkinMark(buf, mark, g, a, skin, seed) {
		if (mark === "freckles") {
			const dot = blendColors(skin.shadow, "#a05a32", .45);
			for (let y = a.eyeY + 3; y <= a.noseY; y++) for (let dx = -a.eyeDx - 3; dx <= a.eyeDx + 3; dx++) {
				if (Math.abs(dx) < 2 || !g.inside(CX$1 + dx + (dx < 0 ? -1 : 1), y)) continue;
				if ((dx * 374761393 + y * 668265263 + seed & 2147483647) / 2147483647 < .3) buf.setPixel(CX$1 + dx, y, dot);
			}
		} else if (mark === "mole") {
			const side = seed % 2 ? 1 : -1;
			buf.setPixel(CX$1 + side * (a.eyeDx + 1), a.noseY + 1, skin.outline);
		} else if (mark === "beauty_mark") {
			const side = seed % 2 ? -1 : 1;
			buf.setPixel(CX$1 + side * (a.mouthHw + 2), a.mouthY - 1, skin.outline);
		}
	}
	/** Ears hang from the eye line to the nose, just outside the cheeks. */
	function paintEars(buf, g, skin, eyeY) {
		const top = eyeY;
		for (const side of [-1, 1]) {
			const fill = side < 0 ? skin.base : skin.shadow;
			const fold = side < 0 ? skin.shadow : skin.deep;
			const x1 = CX$1 + side * (g.hw(top + 2) + 1);
			const x2 = x1 + side;
			const x3 = x2 + side;
			for (let i = 0; i < 5; i++) {
				const y = top + i;
				buf.setPixel(x1, y, i === 1 || i === 2 ? fold : fill);
				if (i < 4) buf.setPixel(x2, y, fill);
				else buf.setPixel(x2, y, skin.outline);
				if (i >= 1 && i <= 3) buf.setPixel(x3, y, skin.outline);
			}
			buf.setPixel(x1, top - 1, skin.outline);
			buf.setPixel(x2, top - 1, skin.outline);
			buf.setPixel(x1, top + 5, skin.outline);
		}
	}
	/** Where an earring hangs: under the lobe of the ear on the image left. */
	function earLobeOf(g, eyeY) {
		return {
			x: CX$1 - (g.hw(eyeY + 2) + 2),
			y: eyeY + 5
		};
	}
	/** Neck column with the chin's cast shadow falling down and to the right. */
	function paintNeck(buf, g, skin) {
		const top = g.headBottom - 3;
		const bottom = 49;
		for (let y = top; y <= bottom; y++) {
			const t = (y - top) / (bottom - top);
			const hw = Math.round(6 + 2 * t * t);
			for (let dx = -hw; dx <= hw; dx++) {
				const castEdge = g.headBottom + 2 + (dx + hw) / 4;
				const cast = y <= castEdge;
				const side = dx > hw - 4;
				let c = skin.base;
				if (cast && side) c = skin.deep;
				else if (cast || side) c = skin.shadow;
				if (Math.abs(dx) === hw) c = dx > 0 ? skin.outline : skin.deep;
				buf.setPixel(CX$1 + dx, y, c);
			}
		}
	}
	function browColorOf(hair, skin) {
		return darkenColor(blendColors(hair.shadow, skin.deep, .5), .18);
	}
	/** One 5px brow over the eye at (cx, eyeY). `inner` is +1 when the nose is to the right. */
	function paintBrow(buf, cx, eyeY, inner, shape, color) {
		const y = eyeY - 3;
		for (let i = -2; i <= 2; i++) {
			const k = i * inner;
			let dy = 0;
			if (shape === "raised") dy = -1;
			else if (shape === "furrowed") dy = k >= 1 ? 1 : k <= -2 ? -1 : 0;
			else if (shape === "sad") dy = k >= 1 ? -1 : k <= -2 ? 1 : 0;
			buf.setPixel(cx + i, y + dy, color);
		}
	}
	/** The nose is drawn by its shadows: the far side of the bridge and the underside. */
	function paintNose(buf, type, noseY, skin) {
		const cx = CX$1;
		switch (type) {
			case "small":
				buf.fillRect(cx, noseY, 2, 1, skin.shadow);
				buf.setPixel(cx, noseY - 1, skin.highlight);
				break;
			case "wide":
				buf.fillRect(30, noseY, 5, 1, skin.shadow);
				buf.setPixel(30, noseY, skin.deep);
				buf.setPixel(34, noseY, skin.deep);
				buf.setPixel(34, noseY - 1, skin.shadow);
				buf.setPixel(cx, noseY - 1, skin.highlight);
				break;
			case "pointed":
				buf.fillRect(33, noseY - 3, 1, 3, skin.shadow);
				buf.fillRect(cx, noseY, 2, 1, skin.deep);
				buf.setPixel(cx, noseY - 1, skin.highlight);
				break;
			case "flat":
				buf.fillRect(30, noseY, 4, 1, skin.shadow);
				buf.setPixel(34, noseY, skin.deep);
				break;
			default:
				buf.fillRect(33, noseY - 2, 1, 2, skin.shadow);
				buf.fillRect(31, noseY, 3, 1, skin.shadow);
				buf.setPixel(33, noseY, skin.deep);
				buf.setPixel(cx, noseY - 1, skin.highlight);
		}
	}
	/** Closed mouth: a lip line, a tinted lower lip and the dip under it. */
	function paintMouthClosed(buf, mouthY, hw, skin, gender, shape) {
		const cx = CX$1;
		const line = darkenColor(blendColors(skin.deep, "#6a2028", .4), .12);
		const lip = blendColors(skin.base, "#c85060", gender === "female" ? .42 : .16);
		if (shape === "neutral") buf.fillRect(cx - hw, mouthY, hw * 2 + 1, 1, line);
		else {
			const corner = shape === "smile" ? -1 : 1;
			buf.setPixel(cx - hw, mouthY + corner, line);
			buf.setPixel(cx + hw, mouthY + corner, line);
			buf.fillRect(cx - hw + 1, mouthY, Math.max(1, hw * 2 - 1), 1, line);
		}
		if (hw >= 2) {
			buf.fillRect(cx - hw + 1, mouthY + 1, hw * 2 - 1, 1, lip);
			buf.fillRect(31, mouthY + 2, 3, 1, skin.shadow);
		}
	}
	// src/portrait/layers/PortraitAccessories.ts
	var CX = 32;
	/** A 7x5 lens frame with cut corners around the eye at (ex, ey). */
	function lensFrame(buf, ex, ey, frame, fill, fillAlpha = 1) {
		if (fill) {
			buf.fillRect(ex - 2, ey - 2, 5, 5, fill, fillAlpha);
			buf.fillRect(ex - 3, ey - 1, 7, 3, fill, fillAlpha);
		}
		buf.fillRect(ex - 2, ey - 2, 5, 1, frame);
		buf.fillRect(ex - 2, ey + 2, 5, 1, frame);
		buf.fillRect(ex - 3, ey - 1, 1, 3, frame);
		buf.fillRect(ex + 3, ey - 1, 1, 3, frame);
	}
	/** Bridge between the lenses and the arms out to the temples. */
	function bridgeAndArms(buf, c, y, color) {
		const { eyeDx } = c.anchors;
		const edge = c.g.hw(y) + 1;
		buf.fillRect(CX - eyeDx + 4, y, eyeDx * 2 - 7, 1, color);
		buf.fillRect(CX - edge, y, edge - eyeDx - 3, 1, color);
		buf.fillRect(CX + eyeDx + 4, y, edge - eyeDx - 3, 1, color);
	}
	function paintAccessory(buf, accessory, c) {
		const { eyeY, eyeDx, noseY, mouthY } = c.anchors;
		const exL = CX - eyeDx;
		const exR = CX + eyeDx;
		const hwEye = c.g.hw(eyeY);
		switch (accessory) {
			case "glasses": {
				const frame = "#26262e";
				for (const ex of [exL, exR]) {
					lensFrame(buf, ex, eyeY, frame, "#c8e0f0", .14);
					buf.setPixel(ex - 2, eyeY - 1, "#ffffff", .55);
				}
				bridgeAndArms(buf, c, eyeY - 1, frame);
				break;
			}
			case "shades": {
				const frame = "#0c0c12";
				for (const ex of [exL, exR]) {
					lensFrame(buf, ex, eyeY, frame, "#181820");
					buf.setPixel(ex - 2, eyeY - 1, "#6a7890");
					buf.setPixel(ex - 1, eyeY, "#3c4658");
				}
				bridgeAndArms(buf, c, eyeY - 1, frame);
				break;
			}
			case "visor": {
				const w = hwEye + 1;
				buf.fillRect(CX - w, eyeY - 3, w * 2 + 1, 6, "#003344");
				buf.fillRect(CX - w, eyeY - 3, w * 2 + 1, 1, "#00aacc");
				buf.fillRect(CX - w, eyeY + 2, w * 2 + 1, 1, "#001c28");
				for (let dx = -w + 1; dx <= w - 1; dx += 2) buf.setPixel(CX + dx, eyeY, "#004a5c");
				buf.fillRect(CX - w + 2, eyeY - 2, 4, 1, "#40d8f0");
				buf.setPixel(CX - w + 2, eyeY - 1, "#40d8f0");
				break;
			}
			case "goggles": {
				const w = hwEye + 1;
				buf.fillRect(CX - w, eyeY - 1, w * 2 + 1, 2, "#2a2420");
				for (const ex of [exL, exR]) {
					lensFrame(buf, ex, eyeY, "#5a4630", "#40a0b0");
					buf.fillRect(ex - 2, eyeY + 1, 5, 1, "#2c7c8c");
					buf.setPixel(ex - 2, eyeY - 1, "#c0f0f8");
					buf.setPixel(ex - 1, eyeY - 1, "#80d0e0");
				}
				buf.fillRect(CX - eyeDx + 4, eyeY, eyeDx * 2 - 7, 1, "#5a4630");
				break;
			}
			case "eyepatch":
			case "eyepatch_right": {
				const ex = accessory === "eyepatch" ? exL : exR;
				const w = c.g.hw(eyeY - 2) + 1;
				buf.fillRect(CX - w, eyeY - 2, w * 2 + 1, 1, "#2a2a30");
				buf.fillRect(ex - 2, eyeY - 2, 5, 5, "#16161a");
				buf.fillRect(ex - 3, eyeY - 1, 7, 3, "#16161a");
				buf.fillRect(ex - 2, eyeY - 2, 4, 1, "#34343c");
				buf.setPixel(ex - 3, eyeY - 1, "#34343c");
				break;
			}
			case "earring":
				if (c.earsHidden) break;
				buf.setPixel(c.lobe.x, c.lobe.y, "#e8c060");
				buf.setPixel(c.lobe.x, c.lobe.y + 1, "#d8a840");
				buf.setPixel(c.lobe.x, c.lobe.y + 2, "#a08030");
				break;
			case "scar": {
				const left = c.scarSide === "left";
				const x0 = CX + (left ? -(eyeDx + 3) : eyeDx + 3);
				const cut = blendColors(c.skin.deep, "#a04848", .5);
				for (let i = 0; i < 6; i++) {
					const x = x0 + (left ? i : -i) * .5;
					buf.setPixel(Math.round(x), eyeY + 2 + i, cut);
				}
				buf.setPixel(x0 + (left ? -1 : 1), eyeY + 3, c.skin.highlight);
				break;
			}
			case "cybernetic": {
				const x = CX + hwEye - 2;
				buf.fillRect(x, eyeY - 4, 3, 8, "#5a5f68");
				buf.fillRect(x, eyeY - 4, 1, 8, "#808892");
				buf.fillRect(x + 2, eyeY - 4, 1, 8, "#3a3e46");
				buf.setPixel(x + 1, eyeY - 2, "#00e0e0");
				buf.setPixel(x + 1, eyeY + 1, "#00e0e0");
				break;
			}
			case "mask": {
				const metal = "#5a626c";
				const dark = "#3a4048";
				const light = "#7a828c";
				const top = noseY - 1;
				const bottom = c.g.headBottom;
				for (let y = top; y <= bottom; y++) {
					const hw = Math.min(7, Math.max(2, c.g.hw(y) - 1));
					buf.fillRect(CX - hw, y, hw * 2 + 1, 1, y === top ? light : y === bottom ? dark : metal);
					if (y > top) buf.setPixel(CX + hw, y, dark);
				}
				buf.fillRect(30, noseY + 2, 5, 4, dark);
				buf.setPixel(31, noseY + 3, light);
				buf.setPixel(33, noseY + 3, light);
				const edge = c.g.hw(noseY) + 1;
				buf.fillRect(CX - edge, noseY, edge - 7, 1, dark);
				buf.fillRect(40, noseY, edge - 7, 1, dark);
				break;
			}
			case "monocle": {
				const gold = "#c8a040";
				lensFrame(buf, exR, eyeY, gold, "#a0d0e8", .25);
				buf.setPixel(exR - 2, eyeY - 1, "#ffffff", .6);
				for (let i = 0; i < 7; i++) buf.setPixel(exR + 3 + (i > 3 ? 1 : 0), eyeY + 2 + i, i % 2 ? "#8a6820" : gold);
				break;
			}
			case "cigar": {
				const x0 = 34;
				buf.fillRect(x0, mouthY, 9, 2, "#8a5830");
				buf.fillRect(x0, mouthY + 1, 9, 1, "#5c3418");
				buf.fillRect(40, mouthY, 1, 2, "#d8b048");
				buf.fillRect(43, mouthY, 1, 2, "#f08030");
				buf.setPixel(44, mouthY, "#f8d060");
				buf.setPixel(45, mouthY - 2, "#9098a0", .7);
				buf.setPixel(46, mouthY - 4, "#b0b8c0", .5);
				buf.setPixel(45, mouthY - 6, "#c8d0d8", .35);
				break;
			}
			case "necklace": {
				const y = c.g.headBottom + 4;
				const gold = "#d8b050";
				const shade = "#8a6820";
				for (let dx = -6; dx <= 6; dx++) {
					const drop = Math.abs(dx) < 2 ? 3 : Math.abs(dx) < 4 ? 2 : Math.abs(dx) < 6 ? 1 : 0;
					buf.setPixel(CX + dx, y + drop, Math.abs(dx) % 2 ? shade : gold);
				}
				buf.fillRect(31, y + 4, 3, 2, gold);
				buf.setPixel(CX, y + 6, gold);
				buf.setPixel(CX, y + 5, shade);
				break;
			}
			case "nose_ring": {
				const metal = "#d8b050";
				buf.setPixel(33, noseY + 1, metal);
				buf.setPixel(34, noseY + 1, "#8a6820");
				buf.setPixel(34, noseY, metal);
				break;
			}
		}
	}
	// src/portrait/layers/PortraitEyes.ts
	var LID = "#20202a";
	var EYE_SHAPES = [
		"round",
		"large",
		"narrow",
		"almond",
		"small"
	];
	function eyeShapeOf(v) {
		return EYE_SHAPES.includes(v ?? "") ? v : "round";
	}
	/** Rows the brow sits above the eye line: a tall eye pushes it up one. */
	function browLiftOf(shape) {
		return eyeShapeOf(shape) === "large" ? 1 : 0;
	}
	function clampi(v, lo, hi) {
		return Math.max(lo, Math.min(hi, v));
	}
	/** The white, toned down a step so it does not glow against dark skin. */
	function scleraOf(pal, shade) {
		const s = pal.sclera ?? "#e8e0d8";
		if (s === "#102020") return s;
		return darkenColor(s, shade);
	}
	function gazeXOf(gazeX) {
		return clampi(Math.round(gazeX), -1, 1);
	}
	/** Lid plus the whites. The iris is painted on top (its own layer when animated). */
	function paintEyeSocket(buf, cx, cy, pal, shape = "round", inner = 1) {
		const white = scleraOf(pal, .1);
		const dim = scleraOf(pal, .28);
		switch (eyeShapeOf(shape)) {
			case "large":
				buf.fillRect(cx - 2, cy - 2, 5, 1, LID);
				buf.fillRect(cx - 2, cy - 1, 5, 2, white);
				buf.fillRect(cx - 1, cy + 1, 3, 1, dim);
				break;
			case "narrow":
				buf.fillRect(cx - 2, cy, 5, 1, LID);
				buf.fillRect(cx - 2, cy + 1, 5, 1, white);
				break;
			case "almond":
				buf.fillRect(cx - 2, cy, 5, 1, LID);
				buf.setPixel(cx - 2 * inner, cy - 1, LID);
				buf.fillRect(cx - 2, cy + 1, 5, 1, white);
				buf.setPixel(cx + 2 * inner, cy + 1, LID);
				break;
			case "small":
				buf.fillRect(cx - 1, cy - 1, 3, 1, LID);
				buf.fillRect(cx - 1, cy, 3, 1, white);
				break;
			default:
				buf.fillRect(cx - 2, cy - 1, 5, 1, LID);
				buf.fillRect(cx - 2, cy, 5, 1, white);
				buf.fillRect(cx - 1, cy + 1, 3, 1, dim);
		}
	}
	/** Iris, pupil and catchlight, shifted one pixel either way for gaze. */
	function paintEyeIris(buf, cx, cy, pal, gazeX, _gazeY, shape = "round", inner = 1) {
		const gx = gazeXOf(gazeX);
		const x0 = cx - 1 + gx;
		const shade = darkenColor(pal.iris, .25);
		switch (eyeShapeOf(shape)) {
			case "large":
				buf.fillRect(x0, cy - 1, 3, 3, pal.iris);
				buf.fillRect(x0 + 1, cy - 1, 1, 2, pal.pupil);
				buf.fillRect(x0, cy + 1, 3, 1, shade);
				buf.setPixel(x0, cy - 1, pal.highlight);
				break;
			case "narrow":
				buf.fillRect(x0, cy + 1, 3, 1, pal.iris);
				buf.setPixel(x0 + 1, cy + 1, pal.pupil);
				buf.setPixel(x0, cy + 1, pal.highlight);
				break;
			case "almond":
				for (let i = 0; i < 3; i++) {
					const x = x0 + i;
					if (x === cx + 2 * inner) continue;
					buf.setPixel(x, cy + 1, i === 1 ? pal.pupil : pal.iris);
				}
				if (x0 !== cx + 2 * inner) buf.setPixel(x0, cy + 1, pal.highlight);
				break;
			case "small":
				buf.setPixel(cx + gx, cy, pal.pupil);
				if (gx === 0) buf.setPixel(cx - 1, cy, pal.iris);
				break;
			default:
				buf.fillRect(x0, cy, 3, 2, pal.iris);
				buf.fillRect(x0 + 1, cy, 1, 2, pal.pupil);
				buf.setPixel(x0 + 2, cy + 1, shade);
				buf.setPixel(x0, cy, pal.highlight);
		}
	}
	/** Static portrait: socket + iris in one pass. */
	function paintEye(buf, cx, cy, pal, gazeX = 0, gazeY = 0, shape = "round", inner = 1) {
		paintEyeSocket(buf, cx, cy, pal, shape, inner);
		paintEyeIris(buf, cx, cy, pal, gazeX, gazeY, shape, inner);
	}
	/**
	* Blink over the eye bed. Closed = skin with the lash line on the eye's
	* bottom row. Half = the lid dropped one row over the top of the eye.
	* down: the eye looks down (a script, a console): at half way the pupil shows
	* under the lowered lid. An eye one row tall has no half way, so its lid closes.
	*/
	function paintEyeBlink(buf, cx, cy, pal, skin, blinkProgress, shape = "round", inner = 1, down = false) {
		const s = eyeShapeOf(shape);
		if (blinkProgress <= .35) {
			paintEyeSocket(buf, cx, cy, pal, s, inner);
			return;
		}
		const hw = s === "small" ? 1 : 2;
		const bottom = s === "small" ? cy : cy + 1;
		const lidRow = s === "large" ? cy - 2 : s === "narrow" || s === "almond" ? cy : cy - 1;
		if (blinkProgress >= .85 || bottom - lidRow < 2) {
			buf.fillRect(cx - 2, cy - 2, 5, 4, skin.base);
			buf.fillRect(cx - hw, bottom, hw * 2 + 1, 1, LID);
			return;
		}
		const half = lidRow + (s === "large" ? 2 : 1);
		buf.fillRect(cx - 2, cy - 2, 5, half - (cy - 2), skin.base);
		buf.fillRect(cx - hw, half, hw * 2 + 1, 1, LID);
		buf.fillRect(cx - 1, half + 1, 3, bottom - half, scleraOf(pal, .28));
		if (down) buf.setPixel(cx, bottom, pal.pupil);
	}
	// src/portrait/layers/PortraitBackgrounds.ts
	/**
	* The space scenes a seed can roll (SPACE_CONFIG): the ones in a job's or the civilian `backgrounds`. The scenes
	* picked only by name are in UNIVERSE_SCENES; the active list of all is Object.keys(getAvatarConfig().scenes).
	*/
	var SCENE_BACKGROUNDS = (() => {
		const rolled = /* @__PURE__ */ new Set([...SPACE_CONFIG.civilian.backgrounds, ...Object.values(SPACE_CONFIG.jobs).flatMap((j) => j.backgrounds)]);
		return Object.keys(SPACE_CONFIG.scenes).filter((s) => rolled.has(s));
	})();
	/** Seed-stable scene pick used when no backgroundType is passed. */
	function defaultBackgroundFor(seed, job) {
		const cfg = getAvatarConfig();
		const rng = new SeededRNG(seed ^ 1540483477 || 1);
		const pool = job && Object.prototype.hasOwnProperty.call(cfg.jobs, job) && cfg.jobs[job].backgrounds || cfg.civilian.backgrounds;
		return rng.pick(pool) ?? "nebula";
	}
	function paintPortraitBackground(buf, type, seed, solidColor, factionArchetype) {
		switch (type) {
			case "none": return;
			case "solid":
				fill(buf, solidColor || "#1a2030");
				break;
			case "gradient":
				paintGradient(buf, solidColor);
				break;
			case "blur":
				paintBlur(buf, seed);
				break;
			default: {
				const scenes = getAvatarConfig().scenes;
				const scene = (Object.prototype.hasOwnProperty.call(scenes, type) ? scenes[type] : void 0) ?? (Object.prototype.hasOwnProperty.call(SEA_SCENES, type) ? SEA_SCENES[type] : void 0);
				if (scene) scene(buf, seed);
				else paintBlur(buf, seed);
				break;
			}
		}
		if (factionArchetype && type !== "none" && type !== "solid") dressFactionBackdrop(buf, factionArchetype, seed);
	}
	// src/portrait/CharacterPortraitGenerator.ts
	/**
	* CharacterPortraitGenerator - Procedural pixel-art character portrait generation
	*
	* Generates deterministic character portraits using seeded RNG and canvas-based
	* pixel-by-pixel rendering. Follows the same patterns as PlanetscapeGenerator
	* and PlanetSphereGenerator.
	*
	* Features:
	* - 64x64 native resolution with NEAREST filter upscaling
	* - Seeded deterministic generation (same seed = same portrait)
	* - Layer-based composition (background, body, face, hair, accessories)
	* - Job-based styling (different accessories/clothing per NPC job)
	*/
	/** The layers of a living portrait, back to front. */
	var LAYER_ORDER = [
		"background",
		"backHair",
		"body",
		"face",
		"eyeSockets",
		"eyeIris",
		"features",
		"facialHair",
		"damage",
		"frontHair",
		"headwear",
		"accessories"
	];
	/** The one buffer every layer repaint is painted in (see repaintLayer). */
	var scratch = null;
	var CharacterPortraitGenerator = class CharacterPortraitGenerator {
		constructor(seed) {
			this.seed = seed;
			this.rng = new SeededRNG(seed);
		}
		/**
		* Generate the portrait as a canvas
		*/
		generateCanvas(params, expressionState) {
			const build = this.beginCanvas(params, expressionState);
			while (build.step());
			return build.canvas;
		}
		/**
		* The same still portrait, painted a piece at a time (the scene, the hair behind, the bust, the head, the
		* features, the hair in front, the hat): call step() until it gives false, then `canvas` is the picture
		* generateCanvas() gives, pixel for pixel. For a host that spreads the work over frames (WarmQueue).
		*/
		beginCanvas(params, expressionState) {
			this.rng = new SeededRNG(this.seed);
			avatarStats.portraits++;
			const buf = new PixelBuffer(64, 64);
			let derived = null;
			let canvas = null;
			let at = 0;
			const pieces = 8;
			return {
				get left() {
					return pieces - at;
				},
				get canvas() {
					return canvas;
				},
				step: () => {
					if (at >= pieces) return false;
					const t0 = started();
					const d = derived ?? (derived = this.deriveAppearance(params));
					switch (at) {
						case 0:
							this.renderBackground(buf, params);
							break;
						case 1:
							this.renderBackHair(buf, d);
							break;
						case 2:
							this.renderNeck(buf, d);
							this.renderBody(buf, d);
							break;
						case 3:
							this.renderFace(buf, d);
							this.renderEars(buf, d);
							break;
						case 4:
							if (expressionState) this.renderFacialFeaturesWithExpression(buf, d, expressionState);
							else this.renderFacialFeatures(buf, d);
							this.renderFacialHair(buf, d);
							if (params.damage) paintPortraitDamage(buf, params.damage, damageGeomOf(d));
							break;
						case 5:
							this.renderFrontHair(buf, d);
							break;
						case 6:
							this.renderHeadwear(buf, d);
							this.renderAccessories(buf, d);
							break;
						default: canvas = buf.toCanvas();
					}
					at++;
					spent(t0, "makeMs");
					return at < pieces;
				}
			};
		}
		/**
		* Render facial features with expression support
		*/
		renderFacialFeaturesWithExpression(buf, derived, expressionState) {
			const placement = derived.featurePlacement;
			const template = derived.faceTemplate;
			const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
			const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
			this.renderEyes(buf, derived, eyeY, placement.eyeSpacing);
			this.renderEyebrowsWithExpression(buf, derived, eyeY, placement.eyeSpacing, expressionState.eyebrows);
			const noseY = Math.floor(faceTop + faceHeight * placement.noseY);
			this.renderNose(buf, derived, noseY);
			const mouthY = Math.floor(faceTop + faceHeight * placement.mouthY);
			this.renderMouthWithExpression(buf, derived, mouthY, placement.mouthWidth, expressionState.mouth, expressionState.mouthOpenProgress);
		}
		/**
		* Generate a random name based on seed and gender
		*/
		generateName(gender) {
			const rng = new SeededRNG(this.seed + 12345);
			const g = gender || (rng.chance(.5) ? "male" : "female");
			const names = getAvatarConfig().names;
			const firstNames = names ? g === "male" ? names.male : names.female : g === "male" ? PortraitTemplatesData.FIRST_NAMES_MALE : PortraitTemplatesData.FIRST_NAMES_FEMALE;
			return `${rng.pick(firstNames) || "Unknown"} ${rng.pick(names ? names.last : PortraitTemplatesData.LAST_NAMES) || "Spacer"}`;
		}
		/**
		* Get the derived appearance without rendering
		*/
		getAppearance(params) {
			this.rng = new SeededRNG(this.seed);
			return this.deriveAppearance(params);
		}
		/**
		* a thin delegate to the canonical resolver. The whole
		* appearance roll (verbatim RNG order) lives in `resolveIdentity`; this
		* method only maps the resolved record into the render-facing
		* DerivedAppearance (palette objects + face template lookup).
		*/
		deriveAppearance(params) {
			const resolved = resolveIdentity(params.seed ?? this.seed, {
				job: params.job,
				gender: params.gender,
				skinTone: params.skinTone,
				hairColor: params.hairColor,
				eyeColor: params.eyeColor,
				faceShape: params.faceShape,
				eyeShape: params.eyeShape,
				age: params.age,
				skinMark: params.skinMark,
				noseType: params.noseType,
				faceWidthJitter: params.faceWidthJitter,
				faceHeightJitter: params.faceHeightJitter,
				hairStyle: params.hairStyle,
				facialHair: params.facialHair,
				headwear: params.headwear,
				clothing: params.clothing,
				clothingColor: params.clothingColor,
				accessories: params.accessories,
				factionArchetype: params.factionArchetype
			});
			const jawCurve = resolved.detail.faceShape;
			const faceTemplate = { ...PortraitTemplatesData.FACE_TEMPLATES[jawCurve] };
			const featurePlacement = { ...PortraitTemplatesData.FEATURE_PLACEMENTS[jawCurve] };
			faceTemplate.widthRatio += resolved.detail.faceWidthJitter;
			faceTemplate.heightRatio += resolved.detail.faceHeightJitter;
			const skinPalette = PortraitPalettesData.SKIN_PALETTES[resolved.skinTone] || PortraitPalettesData.SKIN_PALETTES.medium;
			const hairPalette = PortraitPalettesData.HAIR_PALETTES[resolved.hairColor] || PortraitPalettesData.HAIR_PALETTES.brown;
			const eyePalette = PortraitPalettesData.EYE_PALETTES[resolved.eyeColor] || PortraitPalettesData.EYE_PALETTES.brown;
			const clothingPalette = getClothingPalette(resolved.clothingColor);
			return {
				gender: resolved.gender,
				faceTemplate,
				featurePlacement,
				faceShapeKey: jawCurve,
				skinPalette,
				hairPalette,
				eyePalette,
				clothingPalette,
				skinToneKey: resolved.skinTone,
				hairColorKey: resolved.hairColor,
				eyeColorKey: resolved.eyeColor,
				hairStyle: resolved.hairStyle,
				facialHair: resolved.facialHair,
				noseType: resolved.detail.noseType,
				eyeShape: resolved.detail.eyeShape,
				age: resolved.detail.age,
				skinMark: resolved.detail.skinMark,
				headwear: resolved.headwear,
				clothing: resolved.clothing,
				accessories: resolved.accessories,
				hasEarring: resolved.accessories.includes("earring"),
				hasScar: resolved.detail.hasScar,
				scarSide: resolved.detail.scarSide,
				factionArchetype: params.factionArchetype ?? resolved.factionArchetype
			};
		}
		renderBackground(buf, params) {
			paintPortraitBackground(buf, params.backgroundType ?? defaultBackgroundFor(this.seed, params.job), this.seed, params.backgroundColor, params.factionArchetype);
		}
		/**
		* the garment bust is now the imperative
		* `paintBust` painter (walker family idiom + gender builds), not JSON row
		* templates. The generator only supplies the resolved palette/skin/gender.
		*/
		renderBody(buf, derived) {
			paintBust(buf, {
				clothing: derived.clothing,
				clothingPalette: derived.clothingPalette,
				skinPalette: derived.skinPalette,
				gender: derived.gender,
				factionArchetype: derived.factionArchetype
			});
		}
		renderNeck(buf, derived) {
			paintNeck(buf, this.headGeom(derived), derived.skinPalette);
		}
		renderFace(buf, derived) {
			this.paintHead(buf, derived);
		}
		/** The scalp shows (bald, buzzed...) unless a covering hides the whole head of hair. */
		scalp(derived) {
			return showsScalp(derived.hairStyle) && !headwearHidesHair(derived.headwear);
		}
		/** Head geometry for this face: every painter fits to this silhouette. */
		headGeom(derived) {
			return headGeomOf(derived.faceTemplate, this.scalp(derived));
		}
		anchors(derived) {
			return faceAnchorsOf(derived.faceTemplate, derived.featurePlacement);
		}
		/** Cel head fill + outline (shared by the static and animated paths). */
		paintHead(buf, derived, lightX = DEFAULT_LIGHT_DIRECTION.x) {
			const g = this.headGeom(derived);
			paintHead(buf, g, derived.skinPalette, this.scalp(derived), lightX);
			if (derived.age === "older") paintAgeLines(buf, g, this.anchors(derived), derived.skinPalette);
			if (derived.skinMark !== "none") paintSkinMark(buf, derived.skinMark, g, this.anchors(derived), derived.skinPalette, this.seed);
		}
		renderEars(buf, derived) {
			if (hairCoversEars(derived.hairStyle) && !headwearHidesHair(derived.headwear)) return;
			paintEars(buf, this.headGeom(derived), derived.skinPalette, this.anchors(derived).eyeY);
		}
		renderFacialFeatures(buf, derived) {
			const placement = derived.featurePlacement;
			const template = derived.faceTemplate;
			const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
			const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
			this.renderEyes(buf, derived, eyeY, placement.eyeSpacing);
			this.renderEyebrows(buf, derived, eyeY, placement.eyeSpacing);
			const noseY = Math.floor(faceTop + faceHeight * placement.noseY);
			this.renderNose(buf, derived, noseY);
			const mouthY = Math.floor(faceTop + faceHeight * placement.mouthY);
			this.renderMouth(buf, derived, mouthY, placement.mouthWidth);
		}
		renderEyes(buf, derived, eyeY, spacing) {
			const eyePalette = derived.eyePalette;
			const halfSpacing = Math.floor(spacing / 2);
			this.renderEye(buf, 32 - halfSpacing, eyeY, eyePalette, false, 0, 0, derived.eyeShape);
			this.renderEye(buf, 32 + halfSpacing, eyeY, eyePalette, true, 0, 0, derived.eyeShape);
		}
		renderEye(buf, cx, cy, palette, isRight, irisOffsetX = 0, irisOffsetY = 0, shape = "round") {
			paintEye(buf, cx, cy, palette, irisOffsetX, irisOffsetY, shape, isRight ? -1 : 1);
		}
		renderEyebrows(buf, derived, eyeY, spacing) {
			this.renderEyebrowsWithExpression(buf, derived, eyeY, spacing, "neutral");
		}
		/** Brows in the hair colour, one 5px stroke each, bent by the expression. */
		renderEyebrowsWithExpression(buf, derived, eyeY, spacing, expression) {
			const color = browColorOf(derived.hairPalette, derived.skinPalette);
			const half = Math.floor(spacing / 2);
			const shape = expression === "one_raised" ? "neutral" : expression;
			const browY = eyeY - browLiftOf(derived.eyeShape);
			paintBrow(buf, 32 - half, browY, 1, expression === "one_raised" ? "raised" : shape, color);
			paintBrow(buf, 32 + half, browY, -1, shape, color);
		}
		renderNose(buf, derived, noseY) {
			paintNose(buf, derived.noseType, noseY, derived.skinPalette);
		}
		renderMouth(buf, derived, mouthY, width) {
			paintMouthClosed(buf, mouthY, Math.min(3, Math.max(1, Math.floor(width / 2))), derived.skinPalette, derived.gender, "neutral");
		}
		/**
		/**
		* Render mouth with expression and breathing animation.
		* Base shapes stay walker-chunky (short deep lines); open-mouth visemes
		* still get a dark gap for speech without painting full doll lips.
		*/
		renderMouthWithExpression(buf, derived, mouthY, width, expression, openProgress) {
			const palette = derived.skinPalette;
			const halfWidth = Math.min(3, Math.max(1, Math.floor(width / 2)));
			paintMouthClosed(buf, mouthY, halfWidth, palette, derived.gender, expression);
			const teeth = "#ded6c4";
			const teethShadow = "#b8b0a0";
			const tongue = "#a04848";
			const mouthDark = "#1a1a1a";
			const mouthDeep = "#0d0d0d";
			const cornerLift = expression === "smile" ? 1 : expression === "frown" ? -1 : 0;
			if (openProgress > .65) {
				buf.fillRect(32 - halfWidth - 1, mouthY - 1, halfWidth * 2 + 3, 5, palette.base);
				buf.fillRect(32 - halfWidth + 1, mouthY, halfWidth * 2 - 1, 3, mouthDark);
				buf.fillRect(32 - halfWidth + 2, mouthY + 1, halfWidth * 2 - 3, 1, mouthDeep);
				for (let dx = -halfWidth + 2; dx <= halfWidth - 2; dx++) buf.setPixel(32 + dx, mouthY, dx % 2 === 0 ? teeth : teethShadow);
				buf.fillRect(31, mouthY + 2, 3, 1, tongue);
				for (let dx = -halfWidth; dx <= halfWidth; dx++) {
					const isCorner = Math.abs(dx) >= halfWidth - 1;
					buf.setPixel(32 + dx, mouthY - 1 + (isCorner ? -cornerLift : 0), palette.deep);
				}
				for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) buf.setPixel(32 + dx, mouthY + 3, palette.shadow);
				return;
			}
			if (openProgress > .4) {
				buf.fillRect(32 - halfWidth - 1, mouthY - 1, halfWidth * 2 + 3, 4, palette.base);
				buf.fillRect(32 - halfWidth + 1, mouthY, halfWidth * 2 - 1, 2, mouthDark);
				for (let dx = -halfWidth + 2; dx <= halfWidth - 2; dx++) buf.setPixel(32 + dx, mouthY, dx % 2 === 0 ? teeth : teethShadow);
				for (let dx = -halfWidth; dx <= halfWidth; dx++) {
					const isCorner = Math.abs(dx) >= halfWidth - 1;
					buf.setPixel(32 + dx, mouthY - 1 + (isCorner ? -cornerLift : 0), palette.deep);
				}
				for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) buf.setPixel(32 + dx, mouthY + 2, palette.shadow);
				return;
			}
			if (openProgress > .2) {
				buf.fillRect(32 - halfWidth - 1, mouthY - 1, halfWidth * 2 + 3, 3, palette.base);
				const gapHalf = Math.max(1, halfWidth - 2);
				buf.fillRect(32 - gapHalf, mouthY, gapHalf * 2 + 1, 1, mouthDark);
				buf.setPixel(32, mouthY, mouthDeep);
				for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) buf.setPixel(32 + dx, mouthY - 1, palette.deep);
				for (let dx = -halfWidth + 1; dx <= halfWidth - 1; dx++) buf.setPixel(32 + dx, mouthY + 1, palette.base);
				return;
			}
			if (Math.abs(openProgress) > .03 && expression !== "smile") {
				const openAmount = Math.abs(openProgress);
				if (openAmount > .15) {
					buf.fillRect(30, mouthY, 5, 2, mouthDark);
					buf.fillRect(31, mouthY, 3, 1, mouthDeep);
				} else if (openAmount > .08) {
					buf.fillRect(30, mouthY, 4, 1, mouthDark);
					buf.fillRect(31, mouthY, 2, 1, mouthDeep);
				} else buf.fillRect(31, mouthY, 2, 1, mouthDark);
			}
		}
		/**
		* Render eye sockets layer (sclera/whites only) - moves with face
		*/
		renderEyeSockets(buf, derived) {
			const placement = derived.featurePlacement;
			const template = derived.faceTemplate;
			const eyePalette = derived.eyePalette;
			const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
			const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
			const halfSpacing = Math.floor(placement.eyeSpacing / 2);
			this.renderEyeSocket(buf, 32 - halfSpacing, eyeY, eyePalette, false, derived.eyeShape);
			this.renderEyeSocket(buf, 32 + halfSpacing, eyeY, eyePalette, true, derived.eyeShape);
		}
		/**
		* Render a single eye socket — lid + muted bed. Iris lives on the iris layer.
		*/
		renderEyeSocket(buf, cx, cy, palette, isRight, shape = "round") {
			paintEyeSocket(buf, cx, cy, palette, shape, isRight ? -1 : 1);
		}
		/**
		* Render eye sockets with blink state (eyelids close based on blink progress)
		* blinkProgress: 0 = fully open, 1 = fully closed
		* rightProgress: when given, the lid of the eye on the right of the picture on
		* its own (a wink). down: the eyes look down (the lid half way shows the pupil).
		*/
		renderEyeSocketsWithBlink(buf, derived, blinkProgress, rightProgress, down = false) {
			const placement = derived.featurePlacement;
			const template = derived.faceTemplate;
			const eyePalette = derived.eyePalette;
			const skinPalette = derived.skinPalette;
			const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
			const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
			const halfSpacing = Math.floor(placement.eyeSpacing / 2);
			this.renderEyeSocketWithBlink(buf, 32 - halfSpacing, eyeY, eyePalette, skinPalette, false, blinkProgress, derived.eyeShape, down);
			this.renderEyeSocketWithBlink(buf, 32 + halfSpacing, eyeY, eyePalette, skinPalette, true, rightProgress ?? blinkProgress, derived.eyeShape, down);
		}
		/**
		* Blink over the 5×3 eye bed. Closed = skin + crease (walker closed-eye).
		*/
		renderEyeSocketWithBlink(buf, cx, cy, eyePalette, skinPalette, isRight, blinkProgress, shape = "round", down = false) {
			paintEyeBlink(buf, cx, cy, eyePalette, skinPalette, blinkProgress, shape, isRight ? -1 : 1, down);
		}
		/**
		* Render eye iris layer (iris/pupil) - can move independently for gaze tracking
		*/
		renderEyeIris(buf, derived, gazeX, gazeY) {
			const placement = derived.featurePlacement;
			const template = derived.faceTemplate;
			const eyePalette = derived.eyePalette;
			const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
			const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
			const halfSpacing = Math.floor(placement.eyeSpacing / 2);
			this.renderSingleEyeIris(buf, 32 - halfSpacing, eyeY, eyePalette, gazeX, gazeY, derived.eyeShape, 1);
			this.renderSingleEyeIris(buf, 32 + halfSpacing, eyeY, eyePalette, gazeX, gazeY, derived.eyeShape, -1);
		}
		/**
		* Single eye iris for the animated layer — 3×2 iris + pupil + catchlight
		* on the muted bed drawn by the socket layer.
		*/
		renderSingleEyeIris(buf, cx, cy, palette, gazeX, gazeY, shape = "round", inner = 1) {
			paintEyeIris(buf, cx, cy, palette, gazeX, gazeY, shape, inner);
		}
		/**
		* Render facial features WITHOUT eyes (for animated portrait layers)
		* Eyes are rendered in separate eyeSockets and eyeIris layers
		*/
		renderFeaturesWithoutEyes(buf, derived, expressionState) {
			const placement = derived.featurePlacement;
			const template = derived.faceTemplate;
			const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
			const eyeY = Math.floor(faceTop + faceHeight * placement.eyeY);
			if (expressionState) this.renderEyebrowsWithExpression(buf, derived, eyeY, placement.eyeSpacing, expressionState.eyebrows);
			else this.renderEyebrows(buf, derived, eyeY, placement.eyeSpacing);
			const noseY = Math.floor(faceTop + faceHeight * placement.noseY);
			this.renderNose(buf, derived, noseY);
			const mouthY = Math.floor(faceTop + faceHeight * placement.mouthY);
			if (expressionState) this.renderMouthWithExpression(buf, derived, mouthY, placement.mouthWidth, expressionState.mouth, expressionState.mouthOpenProgress);
			else this.renderMouth(buf, derived, mouthY, placement.mouthWidth);
		}
		renderBackHair(buf, derived) {
			if (headwearHidesHair(derived.headwear)) return;
			paintHairBack(buf, derived.hairStyle, derived.hairPalette, this.headGeom(derived));
		}
		renderFrontHair(buf, derived) {
			if (headwearHidesHair(derived.headwear)) return;
			paintHairFront(buf, derived.hairStyle, derived.hairPalette, headwearCoversHair(derived.headwear), this.headGeom(derived));
		}
		renderFacialHair(buf, derived) {
			paintFacialHair(buf, derived.facialHair, derived.hairPalette, derived.skinPalette, this.seed, this.headGeom(derived), this.anchors(derived));
		}
		/**
		* Fabric hats take the person's garment colorway; hard hats use fixed
		* materials. The hat is fitted to the head so it can shade the brow.
		*/
		renderHeadwear(buf, derived) {
			if (derived.headwear === "none") return;
			paintHeadwear(buf, derived.headwear, derived.clothingPalette, this.headGeom(derived));
		}
		renderAccessories(buf, derived) {
			const g = this.headGeom(derived);
			const anchors = this.anchors(derived);
			for (const accessory of derived.accessories) paintAccessory(buf, accessory, {
				g,
				anchors,
				skin: derived.skinPalette,
				scarSide: derived.scarSide,
				earsHidden: hairCoversEars(derived.hairStyle),
				lobe: earLobeOf(g, anchors.eyeY)
			});
		}
		/**
		* Generate an animated portrait with separate layers for parallax effect
		*/
		generateAnimatedPortrait(params) {
			const build = this.beginAnimatedPortrait(params);
			while (build.step());
			return build.portrait;
		}
		/**
		* The same portrait, built a piece at a time: one layer a step(), then the picture put together. For a host
		* that spreads the work over frames (WarmQueue does it within a time budget). The result is the portrait
		* generateAnimatedPortrait() gives, pixel for pixel.
		*/
		beginAnimatedPortrait(params) {
			this.rng = new SeededRNG(this.seed);
			avatarStats.faces++;
			let derived = null;
			const layers = [];
			let portrait = null;
			const pieces = LAYER_ORDER.length + 1;
			let at = 0;
			return {
				get left() {
					return pieces - at;
				},
				get portrait() {
					return portrait;
				},
				step: () => {
					if (at >= pieces) return false;
					const t0 = started();
					if (at < LAYER_ORDER.length) {
						if (!derived) derived = this.deriveAppearance(params);
						const layerType = LAYER_ORDER[at];
						layers.push({
							type: layerType,
							canvas: this.generateLayer(layerType, derived, params),
							parallaxMultiplier: LAYER_PARALLAX_CONFIG[layerType],
							depthOffset: at * .1,
							offsetX: 0,
							offsetY: 0
						});
					} else portrait = this.finishAnimatedPortrait(layers, derived);
					at++;
					spent(t0, "makeMs");
					return at < pieces;
				}
			};
		}
		/** The last piece of a build: the picture put together, and the state a living portrait starts in. */
		finishAnimatedPortrait(layers, derived) {
			const compositeCanvas = document.createElement("canvas");
			compositeCanvas.width = 64;
			compositeCanvas.height = 64;
			this.compositeLayersToCanvas(layers, compositeCanvas);
			return {
				layers,
				lightDir: { ...DEFAULT_LIGHT_DIRECTION },
				headRotation: {
					yaw: 0,
					pitch: 0
				},
				targetRotation: {
					yaw: 0,
					pitch: 0
				},
				eyeGaze: {
					x: 0,
					y: 0
				},
				targetEyeGaze: {
					x: 0,
					y: 0
				},
				blinkState: {
					progress: 0,
					isBlinking: false,
					isOpening: false,
					nextBlinkTime: 2e3 + Math.random() * 3e3,
					closeDuration: 70,
					openDuration: 110,
					doubleBlinkPending: false
				},
				expressionState: {
					eyebrows: "neutral",
					mouth: "neutral",
					mouthOpenProgress: 0,
					expressionTimer: 3e3 + Math.random() * 5e3
				},
				gazeBehavior: {
					mode: "follow_mouse",
					modeTimer: 0,
					nextModeCheckTimer: 5e3 + Math.random() * 5e3,
					awayDirection: {
						x: 0,
						y: 0
					},
					saccadeTimer: 800 + Math.random() * 1500,
					saccadeOffset: {
						x: 0,
						y: 0
					}
				},
				talkState: {
					isTalking: false,
					targetOpen: 0,
					currentOpen: 0,
					nextVisemeTimer: 0,
					energy: .8
				},
				flinchState: {
					active: false,
					time: 0,
					duration: 0,
					intensity: 0,
					dirX: 0,
					dirY: 0,
					offsetX: 0,
					offsetY: 0
				},
				idleMotion: {
					time: 0,
					phaseX: this.seed % 977 * .037,
					phaseY: this.seed % 787 * .041,
					breathPhase: this.seed % 613 * .029
				},
				derived,
				compositeCanvas
			};
		}
		/**
		* Generate a single layer canvas
		*/
		generateLayer(layerType, derived, params) {
			const buf = new PixelBuffer(64, 64);
			switch (layerType) {
				case "background":
					this.renderBackground(buf, params);
					break;
				case "backHair":
					this.renderBackHair(buf, derived);
					break;
				case "body":
					this.renderNeck(buf, derived);
					this.renderBody(buf, derived);
					break;
				case "face":
					this.renderFaceWithLighting(buf, derived, DEFAULT_LIGHT_DIRECTION);
					this.renderEars(buf, derived);
					break;
				case "eyeSockets":
					this.renderEyeSockets(buf, derived);
					break;
				case "eyeIris":
					this.renderEyeIris(buf, derived, 0, 0);
					break;
				case "features":
					this.renderFeaturesWithoutEyes(buf, derived);
					break;
				case "facialHair":
					this.renderFacialHair(buf, derived);
					break;
				case "damage":
					if (params.damage) paintPortraitDamage(buf, params.damage, damageGeomOf(derived));
					break;
				case "frontHair":
					this.renderFrontHair(buf, derived);
					break;
				case "headwear":
					this.renderHeadwear(buf, derived);
					break;
				case "accessories": this.renderAccessories(buf, derived);
			}
			return buf.toCanvas();
		}
		/**
		* Render face with 3D lighting based on normals
		*/
		renderFaceWithLighting(buf, derived, lightDir) {
			this.paintHead(buf, derived, lightDir.x);
		}
		/**
		* Composite all layers to the output canvas with current offsets
		*/
		compositeLayersToCanvas(layers, outputCanvas) {
			avatarStats.composites++;
			const ctx = outputCanvas.getContext("2d");
			ctx.clearRect(0, 0, 64, 64);
			for (const layer of layers) ctx.drawImage(layer.canvas, Math.round(layer.offsetX), Math.round(layer.offsetY));
		}
		/**
		* Update layer offsets based on head rotation
		*/
		updateLayerOffsets(portrait) {
			this.applyLayerOffsets(portrait, 0);
			this.compositeLayersToCanvas(portrait.layers, portrait.compositeCanvas);
		}
		/**
		* Compute and store per-layer offsets from head rotation + flinch shake +
		* breathing bob. Returns true if any rounded (visible) offset changed.
		*/
		applyLayerOffsets(portrait, breath) {
			const { yaw, pitch } = portrait.headRotation;
			const flinch = portrait.flinchState;
			const maxOffset = 5;
			const yawOffset = Math.sin(yaw) * maxOffset + flinch.offsetX;
			const pitchOffset = Math.sin(pitch) * maxOffset * .6 + flinch.offsetY;
			let changed = false;
			for (const layer of portrait.layers) {
				let ox = yawOffset * layer.parallaxMultiplier;
				let oy = pitchOffset * layer.parallaxMultiplier;
				if (layer.type === "body") oy += breath * .7;
				else if (layer.type !== "background") oy += breath * .3;
				if (Math.round(ox) !== Math.round(layer.offsetX) || Math.round(oy) !== Math.round(layer.offsetY)) changed = true;
				layer.offsetX = ox;
				layer.offsetY = oy;
			}
			return changed;
		}
		/**
		* Adjust light direction based on head rotation
		*/
		adjustLightForHeadTurn(baseLight, headYaw, headPitch) {
			const cosYaw = Math.cos(-headYaw);
			const sinYaw = Math.sin(-headYaw);
			const cosPitch = Math.cos(-headPitch);
			const sinPitch = Math.sin(-headPitch);
			const x1 = baseLight.x * cosYaw - baseLight.z * sinYaw;
			const z1 = baseLight.x * sinYaw + baseLight.z * cosYaw;
			return {
				x: x1,
				y: baseLight.y * cosPitch - z1 * sinPitch,
				z: baseLight.y * sinPitch + z1 * cosPitch
			};
		}
		/**
		* Regenerate face layer with new lighting
		*/
		regenerateFaceLayer(portrait, lightDir) {
			if (!this.repaintLayer(portrait, "face", (buf) => {
				this.renderFaceWithLighting(buf, portrait.derived, lightDir);
				this.renderEars(buf, portrait.derived);
			})) return;
			portrait.lightDir = lightDir;
		}
		/**
		* Paint the damage layer again at a new level (0 clean to 3 heavy). The damage a portrait shows lives on this
		* one layer, so a face built once follows its pilot's damage without being built again: the picture is the one
		* a portrait built at that level has, pixel for pixel. Put the picture together afterwards
		* (compositeLayersToCanvas); LivingFace.setDamage does both.
		*/
		regenerateDamageLayer(portrait, damage) {
			const level = Math.max(0, Math.min(3, damage | 0));
			avatarStats.damage++;
			this.repaintLayer(portrait, "damage", (buf) => {
				if (!level) return false;
				paintPortraitDamage(buf, level, damageGeomOf(portrait.derived));
			});
		}
		/**
		* Paint one layer of a portrait again. `paint` draws it into a clear 64 x 64 buffer; returning false leaves the
		* layer empty. The layer keeps its canvas, and one buffer serves every repaint, so nothing is made: a blink or
		* a letter of speech costs one write to the layer. Gives false when the portrait has no such layer.
		*/
		repaintLayer(portrait, type, paint) {
			const layer = portrait.layers.find((l) => l.type === type);
			if (!layer) return false;
			avatarStats.repaints++;
			const ctx = layer.canvas.getContext("2d");
			if (!PERF.cache) {
				const buf = new PixelBuffer(64, 64);
				const drew = paint(buf) !== false;
				ctx.clearRect(0, 0, 64, 64);
				if (drew) ctx.drawImage(buf.toCanvas(), 0, 0);
				return true;
			}
			const buf = scratch ?? (scratch = new PixelBuffer(64, 64));
			buf.clear();
			if (paint(buf) !== false) buf.copyTo(ctx);
			else ctx.clearRect(0, 0, 64, 64);
			return true;
		}
		/**
		* Regenerate eye iris layer with new gaze direction
		*/
		regenerateEyeIrisLayer(portrait) {
			this.repaintLayer(portrait, "eyeIris", (buf) => {
				if (this.easeBlink(portrait.blinkState.progress) > .35) return false;
				this.renderEyeIris(buf, portrait.derived, portrait.eyeGaze.x, portrait.eyeGaze.y);
			});
		}
		/**
		* Update eye gaze with smooth interpolation
		* Call this in the update loop with target gaze from mouse position
		*/
		updateEyeGaze(portrait, targetGazeX, targetGazeY, lerpSpeed = .15) {
			portrait.targetEyeGaze.x = targetGazeX;
			portrait.targetEyeGaze.y = targetGazeY;
			const oldGazeX = portrait.eyeGaze.x;
			const oldGazeY = portrait.eyeGaze.y;
			portrait.eyeGaze.x += (targetGazeX - portrait.eyeGaze.x) * lerpSpeed;
			portrait.eyeGaze.y += (targetGazeY - portrait.eyeGaze.y) * lerpSpeed;
			const oldRoundedX = Math.round(oldGazeX);
			const oldRoundedY = Math.round(oldGazeY);
			const newRoundedX = Math.round(portrait.eyeGaze.x);
			const newRoundedY = Math.round(portrait.eyeGaze.y);
			if (oldRoundedX !== newRoundedX || oldRoundedY !== newRoundedY) {
				this.regenerateEyeIrisLayer(portrait);
				return true;
			}
			return false;
		}
		/**
		* Calculate target eye gaze from mouse position relative to portrait
		* Returns normalized gaze coordinates (-1 to 1)
		*/
		calculateEyeGazeFromMouse(mouseX, mouseY, portraitCenterX, portraitCenterY, maxDistance = 150) {
			const dx = mouseX - portraitCenterX;
			const dy = mouseY - portraitCenterY;
			return {
				x: Math.max(-1, Math.min(1, dx / maxDistance)),
				y: Math.max(-1, Math.min(1, dy / maxDistance))
			};
		}
		/**
		* Update gaze behavior state for natural eye movement
		* Returns the target gaze to use, or null if mouse tracking should be used
		*/
		updateGazeBehavior(portrait, mouseGaze, deltaMs) {
			const behavior = portrait.gazeBehavior;
			behavior.saccadeTimer -= deltaMs;
			if (behavior.saccadeTimer <= 0) {
				behavior.saccadeOffset = {
					x: (Math.random() - .5) * .35,
					y: (Math.random() - .5) * .25
				};
				behavior.saccadeTimer = 500 + Math.random() * 1800;
			}
			if (behavior.mode !== "follow_mouse") {
				behavior.modeTimer -= deltaMs;
				if (behavior.modeTimer <= 0) {
					behavior.mode = "follow_mouse";
					behavior.nextModeCheckTimer = 5e3 + Math.random() * 5e3;
				}
			}
			if (behavior.mode === "follow_mouse") {
				behavior.nextModeCheckTimer -= deltaMs;
				if (behavior.nextModeCheckTimer <= 0) {
					const roll = Math.random();
					if (roll < .5) {
						behavior.mode = "look_straight";
						behavior.modeTimer = 4e3 + Math.random() * 2e3;
					} else if (roll < .75) {
						behavior.mode = "look_away";
						behavior.modeTimer = 300 + Math.random() * 500;
						behavior.awayDirection = {
							x: -Math.sign(mouseGaze.x || .5) * (.5 + Math.random() * .5),
							y: (Math.random() - .5) * .6
						};
					} else behavior.nextModeCheckTimer = 3e3 + Math.random() * 4e3;
				}
			}
			const sac = behavior.saccadeOffset;
			switch (behavior.mode) {
				case "look_straight": return {
					x: sac.x,
					y: sac.y
				};
				case "look_away": return {
					x: behavior.awayDirection.x + sac.x * .5,
					y: behavior.awayDirection.y + sac.y * .5
				};
				default: return null;
			}
		}
		/**
		* Regenerate eye sockets layer with current blink state
		*/
		regenerateEyeSocketsLayer(portrait) {
			this.repaintLayer(portrait, "eyeSockets", (buf) => {
				this.renderEyeSocketsWithBlink(buf, portrait.derived, this.easeBlink(portrait.blinkState.progress));
			});
		}
		/**
		* Trigger a blink animation
		*/
		triggerBlink(portrait) {
			if (portrait.blinkState.isBlinking) return;
			const blinkState = portrait.blinkState;
			blinkState.isBlinking = true;
			blinkState.isOpening = false;
			blinkState.progress = 0;
			blinkState.closeDuration = 55 + Math.random() * 35;
			blinkState.openDuration = 90 + Math.random() * 60;
			blinkState.doubleBlinkPending = !blinkState.doubleBlinkPending && Math.random() < .15;
		}
		/**
		* Update blink animation state
		* Call this in the update loop
		*
		* @param portrait The animated portrait
		* @param deltaMs Time since last update in milliseconds
		* @returns true if blink state changed and layers need re-render
		*/
		updateBlink(portrait, deltaMs) {
			const blinkState = portrait.blinkState;
			let needsRender = false;
			if (blinkState.isBlinking) {
				const prevProgress = blinkState.progress;
				if (!blinkState.isOpening) {
					blinkState.progress += deltaMs / blinkState.closeDuration;
					if (blinkState.progress >= 1) {
						blinkState.progress = 1;
						blinkState.isOpening = true;
					}
				} else {
					blinkState.progress -= deltaMs / blinkState.openDuration;
					if (blinkState.progress <= 0) {
						blinkState.progress = 0;
						blinkState.isBlinking = false;
						blinkState.isOpening = false;
						if (blinkState.doubleBlinkPending) blinkState.nextBlinkTime = 120 + Math.random() * 120;
						else blinkState.nextBlinkTime = 2e3 + Math.random() * 4e3;
					}
				}
				const easedPrev = this.easeBlink(prevProgress);
				const easedNew = this.easeBlink(blinkState.progress);
				if (Math.floor(easedPrev * 3) !== Math.floor(easedNew * 3) || prevProgress === 0 && blinkState.progress > 0 || blinkState.progress === 0 && prevProgress > 0) {
					this.regenerateEyeSocketsLayer(portrait);
					this.regenerateEyeIrisLayer(portrait);
					needsRender = true;
				}
			} else {
				blinkState.nextBlinkTime -= deltaMs;
				if (blinkState.nextBlinkTime <= 0) this.triggerBlink(portrait);
			}
			return needsRender;
		}
		/** Smoothstep easing for eyelid motion */
		easeBlink(t) {
			const c = Math.max(0, Math.min(1, t));
			return c * c * (3 - 2 * c);
		}
		static {
			this.EYEBROW_EXPRESSIONS = [
				"neutral",
				"raised",
				"furrowed",
				"sad",
				"one_raised"
			];
		}
		static {
			this.MOUTH_EXPRESSIONS = [
				"neutral",
				"smile",
				"frown"
			];
		}
		/**
		* Regenerate features layer with current expression state
		*/
		regenerateFeaturesLayer(portrait) {
			this.repaintLayer(portrait, "features", (buf) => {
				this.renderFeaturesWithoutEyes(buf, portrait.derived, portrait.expressionState);
			});
		}
		/**
		* Manually set expression (for click/hover triggers)
		*/
		setExpression(portrait, eyebrows, mouth) {
			const state = portrait.expressionState;
			if (eyebrows !== void 0) state.eyebrows = eyebrows;
			if (mouth !== void 0) state.mouth = mouth;
			state.expressionTimer = 2e3 + Math.random() * 2e3;
			this.regenerateFeaturesLayer(portrait);
		}
		/**
		* Set mouth open amount for speech animation sync.
		* @param portrait The animated portrait
		* @param amount Mouth open amount (0 = closed, 0.5 = partial, 1.0 = fully open)
		* @param immediate When true (default) the mouth snaps and re-renders now;
		*   when false it becomes a target that updateTalk() eases toward, which is
		*   what animated portraits should use for smooth speech.
		*/
		setMouthOpenAmount(portrait, amount, immediate = true) {
			const talk = portrait.talkState;
			talk.targetOpen = Math.max(0, Math.min(1, amount));
			if (immediate) {
				talk.currentOpen = talk.targetOpen;
				this.applyMouthOpen(portrait);
			}
		}
		/**
		* Push the smoothed talk openness into the rendered features layer.
		* Returns true if the layer was regenerated.
		*/
		applyMouthOpen(portrait) {
			const state = portrait.expressionState;
			const newProgress = portrait.talkState.currentOpen * .8;
			if (Math.abs(state.mouthOpenProgress - newProgress) > .05) {
				state.mouthOpenProgress = newProgress;
				this.regenerateFeaturesLayer(portrait);
				return true;
			}
			return false;
		}
		/**
		* Start procedural talking: the mouth cycles through syllable-like visemes
		* until stopTalking() is called. Use this when there's no per-character
		* text sync available.
		* @param energy 0-1, how animated the talking is
		*/
		startTalking(portrait, energy = .8) {
			const talk = portrait.talkState;
			talk.isTalking = true;
			talk.energy = Math.max(.2, Math.min(1, energy));
			talk.nextVisemeTimer = 0;
		}
		/**
		* Stop procedural talking; the mouth eases closed.
		*/
		stopTalking(portrait) {
			const talk = portrait.talkState;
			talk.isTalking = false;
			talk.targetOpen = 0;
		}
		/**
		* Update talking animation. Generates procedural visemes while isTalking,
		* and always eases currentOpen toward targetOpen (so char-synced speech via
		* setMouthOpenAmount(amount, false) is smoothed too).
		* @returns true if the features layer changed and needs re-composite
		*/
		updateTalk(portrait, deltaMs) {
			const talk = portrait.talkState;
			if (talk.isTalking) {
				talk.nextVisemeTimer -= deltaMs;
				if (talk.nextVisemeTimer <= 0) {
					const roll = Math.random();
					if (roll < .15) {
						talk.targetOpen = 0;
						talk.nextVisemeTimer = 90 + Math.random() * 160;
					} else if (roll < .5) {
						talk.targetOpen = .3 + Math.random() * .3;
						talk.nextVisemeTimer = 60 + Math.random() * 90;
					} else {
						talk.targetOpen = (.6 + Math.random() * .4) * talk.energy;
						talk.nextVisemeTimer = 70 + Math.random() * 110;
					}
				}
			}
			const diff = talk.targetOpen - talk.currentOpen;
			if (Math.abs(diff) > .001) {
				const rate = diff > 0 ? .5 : .32;
				talk.currentOpen += diff * Math.min(1, deltaMs / 16.7 * rate);
				if (Math.abs(talk.targetOpen - talk.currentOpen) < .02) talk.currentOpen = talk.targetOpen;
				return this.applyMouthOpen(portrait);
			}
			return false;
		}
		/**
		* Trigger a hit-reaction flinch: eyes squeeze shut and the head recoils
		* with a decaying shake. Safe to call repeatedly (restarts the flinch).
		* @param intensity 0-1 hit strength
		* @param dirX Optional impact direction; random if omitted
		*/
		triggerFlinch(portrait, intensity = 1, dirX, dirY) {
			const flinch = portrait.flinchState;
			flinch.active = true;
			flinch.time = 0;
			flinch.intensity = Math.max(.2, Math.min(1, intensity));
			flinch.duration = 350 + flinch.intensity * 250;
			if (dirX !== void 0 || dirY !== void 0) {
				flinch.dirX = dirX ?? 0;
				flinch.dirY = dirY ?? 0;
			} else {
				const angle = Math.random() * Math.PI * 2;
				flinch.dirX = Math.cos(angle);
				flinch.dirY = Math.sin(angle) * .5;
			}
			const blink = portrait.blinkState;
			if (!blink.isBlinking) this.triggerBlink(portrait);
			blink.isOpening = false;
			blink.closeDuration = 40;
			blink.openDuration = 200 + Math.random() * 150;
			blink.doubleBlinkPending = false;
		}
		/**
		* Update flinch shake. Damped oscillation: sharp recoil along the impact
		* direction, wobbling back to rest.
		* @returns true if the shake offset moved by a visible pixel
		*/
		updateFlinch(portrait, deltaMs) {
			const flinch = portrait.flinchState;
			if (!flinch.active) {
				if (flinch.offsetX !== 0 || flinch.offsetY !== 0) {
					flinch.offsetX = 0;
					flinch.offsetY = 0;
					return true;
				}
				return false;
			}
			flinch.time += deltaMs;
			const t = flinch.time / flinch.duration;
			if (t >= 1) {
				flinch.active = false;
				const wasOffset = Math.round(flinch.offsetX) !== 0 || Math.round(flinch.offsetY) !== 0;
				flinch.offsetX = 0;
				flinch.offsetY = 0;
				return wasOffset;
			}
			const decay = Math.exp(-4.5 * t);
			const wobble = Math.cos(t * Math.PI * 5);
			const amp = 3.5 * flinch.intensity * decay * wobble;
			const prevX = Math.round(flinch.offsetX);
			const prevY = Math.round(flinch.offsetY);
			flinch.offsetX = flinch.dirX * amp;
			flinch.offsetY = flinch.dirY * amp + flinch.intensity * decay * .8;
			return prevX !== Math.round(flinch.offsetX) || prevY !== Math.round(flinch.offsetY);
		}
		/**
		* Update head rotation from gaze-following + idle sway + breathing, and
		* push the resulting parallax offsets into the layers. Also relights the
		* face when the head turns far enough (quantized so it's cheap).
		* @param gaze Where the head should lean toward (usually current eye gaze)
		* @returns true if any layer offset visibly changed
		*/
		updateHeadMotion(portrait, deltaMs, gaze) {
			const idle = portrait.idleMotion;
			idle.time += deltaMs;
			const t = idle.time / 1e3;
			const swayYaw = Math.sin(t * .31 + idle.phaseX) * .5 + Math.sin(t * .73 + idle.phaseX * 1.7) * .5;
			const swayPitch = Math.sin(t * .27 + idle.phaseY) * .5 + Math.sin(t * .61 + idle.phaseY * 1.3) * .5;
			const gx = gaze ? gaze.x : portrait.eyeGaze.x;
			const gy = gaze ? gaze.y : portrait.eyeGaze.y;
			const maxYaw = Math.PI / 10;
			const maxPitch = Math.PI / 18;
			portrait.targetRotation.yaw = gx * maxYaw * .7 + swayYaw * .06;
			portrait.targetRotation.pitch = gy * maxPitch * .7 + swayPitch * .05;
			const lerp = Math.min(1, deltaMs / 16.7 * .07);
			portrait.headRotation.yaw += (portrait.targetRotation.yaw - portrait.headRotation.yaw) * lerp;
			portrait.headRotation.pitch += (portrait.targetRotation.pitch - portrait.headRotation.pitch) * lerp;
			const breath = Math.sin(t * 2.1 + idle.breathPhase);
			let changed = this.applyLayerOffsets(portrait, breath);
			const bucket = Math.round(portrait.headRotation.yaw / maxYaw * 2);
			if (bucket !== idle.lightBucket) {
				idle.lightBucket = bucket;
				const lightDir = this.adjustLightForHeadTurn(DEFAULT_LIGHT_DIRECTION, portrait.headRotation.yaw, portrait.headRotation.pitch);
				this.regenerateFaceLayer(portrait, lightDir);
				changed = true;
			}
			return changed;
		}
		/**
		* Master per-frame animation update: blink, natural gaze (behavior modes +
		* saccades), talking, flinch shake, and idle head motion, followed by a
		* single re-composite if anything changed.
		* @param opts.mouseGaze Normalized gaze target from the mouse, or null when
		*   there is no mouse tracking (eyes wander on their own)
		* @returns true if the composite canvas changed (caller should redraw)
		*/
		updatePortraitAnimation(portrait, deltaMs, opts) {
			const dt = Math.min(deltaMs, 100);
			let needsComposite = false;
			needsComposite = this.updateBlink(portrait, dt) || needsComposite;
			const mouseGaze = opts?.mouseGaze ?? null;
			const behaviorGaze = this.updateGazeBehavior(portrait, mouseGaze ?? {
				x: 0,
				y: 0
			}, dt);
			const sac = portrait.gazeBehavior.saccadeOffset;
			const target = behaviorGaze ?? {
				x: (mouseGaze?.x ?? 0) + sac.x * .5,
				y: (mouseGaze?.y ?? 0) + sac.y * .5
			};
			needsComposite = this.updateEyeGaze(portrait, target.x, target.y) || needsComposite;
			needsComposite = this.updateTalk(portrait, dt) || needsComposite;
			needsComposite = this.updateFlinch(portrait, dt) || needsComposite;
			needsComposite = this.updateHeadMotion(portrait, dt, target) || needsComposite;
			if (needsComposite) this.compositeLayersToCanvas(portrait.layers, portrait.compositeCanvas);
			return needsComposite;
		}
		/**
		* Cycle to the next expression (for click interaction)
		*/
		cycleExpression(portrait) {
			const state = portrait.expressionState;
			const nextEyebrowIndex = (CharacterPortraitGenerator.EYEBROW_EXPRESSIONS.indexOf(state.eyebrows) + 1) % CharacterPortraitGenerator.EYEBROW_EXPRESSIONS.length;
			state.eyebrows = CharacterPortraitGenerator.EYEBROW_EXPRESSIONS[nextEyebrowIndex];
			const nextMouthIndex = (CharacterPortraitGenerator.MOUTH_EXPRESSIONS.indexOf(state.mouth) + 1) % CharacterPortraitGenerator.MOUTH_EXPRESSIONS.length;
			state.mouth = CharacterPortraitGenerator.MOUTH_EXPRESSIONS[nextMouthIndex];
			state.expressionTimer = 3e3 + Math.random() * 3e3;
			this.regenerateFeaturesLayer(portrait);
		}
		/**
		* Update expression animation state
		* Call this in the update loop
		*
		* @param portrait The animated portrait
		* @param deltaMs Time since last update in milliseconds
		* @returns true if expression changed and layers need re-render
		*/
		updateExpression(portrait, deltaMs) {
			const state = portrait.expressionState;
			let needsRender = false;
			const talk = portrait.talkState;
			const talkActive = talk.isTalking || talk.currentOpen > .02 || talk.targetOpen > .02;
			const prevOpenProgress = state.mouthOpenProgress;
			if (!talkActive) state.mouthOpenProgress = .1 * Math.sin(Date.now() / 3e3 * Math.PI * 2);
			const breathingChanged = prevOpenProgress > .05 !== state.mouthOpenProgress > .05;
			state.expressionTimer -= deltaMs;
			if (state.expressionTimer <= 0) {
				const newEyebrows = CharacterPortraitGenerator.EYEBROW_EXPRESSIONS[Math.floor(Math.random() * CharacterPortraitGenerator.EYEBROW_EXPRESSIONS.length)];
				const newMouth = CharacterPortraitGenerator.MOUTH_EXPRESSIONS[Math.floor(Math.random() * CharacterPortraitGenerator.MOUTH_EXPRESSIONS.length)];
				if (newEyebrows !== state.eyebrows || newMouth !== state.mouth) {
					state.eyebrows = newEyebrows;
					state.mouth = newMouth;
					needsRender = true;
				}
				state.expressionTimer = 3e3 + Math.random() * 5e3;
			}
			if (breathingChanged || needsRender) {
				this.regenerateFeaturesLayer(portrait);
				needsRender = true;
			}
			return needsRender;
		}
		/**
		* 2D value noise (matches PlanetscapeGenerator implementation)
		*/
		valueNoise2D(x, y) {
			const ix = Math.floor(x);
			const iy = Math.floor(y);
			const fx = x - ix;
			const fy = y - iy;
			const sx = fx * fx * (3 - 2 * fx);
			const sy = fy * fy * (3 - 2 * fy);
			const hash = (px, py) => {
				return ((px * 374761393 + py * 668265263 + this.seed ^ this.seed >> 13) * 1274126177 >> 16 & 65535) / 65535;
			};
			const n00 = hash(ix, iy);
			const n10 = hash(ix + 1, iy);
			const n01 = hash(ix, iy + 1);
			const n11 = hash(ix + 1, iy + 1);
			const nx0 = n00 + (n10 - n00) * sx;
			return nx0 + (n01 + (n11 - n01) * sx - nx0) * sy;
		}
	};
	/**
	* Generate a portrait canvas for a seed
	*/
	function generatePortraitCanvas(seed, params) {
		return new CharacterPortraitGenerator(seed).generateCanvas({
			seed,
			...params
		});
	}
	/**
	* Generate a name for a seed
	*/
	function generatePortraitName(seed, gender) {
		return new CharacterPortraitGenerator(seed).generateName(gender);
	}
	// src/portrait/AnimatedPortraitPlayer.ts
	/**
	* AnimatedPortraitPlayer: drives a living portrait on a canvas you own, with
	* no framework. Blinks (with the odd double blink), eyes that wander, glance
	* away and dart about, or follow the mouse, procedural talking or a mouth
	* you open per character, expressions, a hit flinch with a glitch burst,
	* idle head sway, breathing and relighting as the head turns.
	*
	* Ported from an earlier React PortraitCanvas and its shared ticker:
	* one requestAnimationFrame drives every mounted player, and players that
	* are offscreen or in a hidden tab skip their update.
	*/
	var subscribers = /* @__PURE__ */ new Set();
	var rafId = 0;
	var lastT = 0;
	function loop(now) {
		rafId = 0;
		if (typeof document !== "undefined" && document.hidden) {
			lastT = now;
			if (subscribers.size > 0) rafId = requestAnimationFrame(loop);
			return;
		}
		const delta = lastT > 0 ? Math.min(100, now - lastT) : 16;
		lastT = now;
		for (const fn of subscribers) try {
			fn(delta);
		} catch {}
		if (subscribers.size > 0) rafId = requestAnimationFrame(loop);
	}
	function subscribe(fn) {
		subscribers.add(fn);
		if (!rafId) {
			lastT = 0;
			rafId = requestAnimationFrame(loop);
		}
		return () => {
			subscribers.delete(fn);
			if (subscribers.size === 0 && rafId) {
				cancelAnimationFrame(rafId);
				rafId = 0;
				lastT = 0;
			}
		};
	}
	var AnimatedPortraitPlayer = class {
		constructor(canvas, params, options = {}) {
			this.mouse = null;
			this.offscreen = false;
			this.glitchEnvelope = 0;
			this.glitchBands = [];
			this.glitchLayoutTime = 0;
			this.unsubscribe = null;
			this.observer = null;
			this.onMouseMove = (e) => {
				this.mouse = {
					x: e.clientX,
					y: e.clientY
				};
			};
			this.canvas = canvas;
			this.opts = {
				size: options.size ?? canvas.width,
				mouseTracking: options.mouseTracking ?? true,
				trackingBounds: options.trackingBounds ?? "viewport",
				blink: options.blink ?? true,
				glitch: options.glitch ?? 0
			};
			canvas.width = this.opts.size;
			canvas.height = this.opts.size;
			canvas.style.imageRendering = "pixelated";
			this.generator = new CharacterPortraitGenerator(params.seed);
			this.portrait = this.generator.generateAnimatedPortrait(params);
			this.draw();
			this.start();
		}
		/** Start animating (called by the constructor). */
		start() {
			if (this.unsubscribe) return;
			this.unsubscribe = subscribe((dt) => this.tick(dt));
			if (this.opts.mouseTracking) this.mouseTarget().addEventListener("mousemove", this.onMouseMove);
			if (typeof IntersectionObserver !== "undefined") {
				this.observer = new IntersectionObserver(([entry]) => {
					this.offscreen = !entry?.isIntersecting;
				});
				this.observer.observe(this.canvas);
			}
		}
		/** Stop animating and release listeners. The last frame stays on the canvas. */
		destroy() {
			this.unsubscribe?.();
			this.unsubscribe = null;
			this.mouseTarget().removeEventListener("mousemove", this.onMouseMove);
			this.observer?.disconnect();
			this.observer = null;
		}
		setExpression(eyebrows, mouth) {
			this.generator.setExpression(this.portrait, eyebrows, mouth);
			this.recomposite();
		}
		/** Procedural talking: the mouth cycles syllable-like shapes until stopped. energy 0-1. */
		startTalking(energy = .8) {
			this.generator.startTalking(this.portrait, energy);
		}
		stopTalking() {
			this.generator.stopTalking(this.portrait);
		}
		/** Speech sync: open the mouth 0-1 per character; the player eases toward it. */
		setMouthOpen(amount) {
			this.generator.setMouthOpenAmount(this.portrait, amount, false);
		}
		/** Hit reaction: eyes squeeze, the head recoils, the picture glitches. intensity 0-1. */
		flinch(intensity = 1) {
			this.generator.triggerFlinch(this.portrait, intensity);
			this.glitchEnvelope = 1;
		}
		blink() {
			this.generator.triggerBlink(this.portrait);
		}
		setGlitch(level) {
			this.opts.glitch = Math.max(0, Math.min(1, level));
		}
		setMouseTracking(on) {
			if (on === this.opts.mouseTracking) return;
			this.opts.mouseTracking = on;
			if (on) this.mouseTarget().addEventListener("mousemove", this.onMouseMove);
			else {
				this.mouseTarget().removeEventListener("mousemove", this.onMouseMove);
				this.mouse = null;
			}
		}
		setBlink(on) {
			this.opts.blink = on;
		}
		mouseTarget() {
			return this.opts.trackingBounds === "viewport" ? window : this.canvas;
		}
		recomposite() {
			this.generator.compositeLayersToCanvas(this.portrait.layers, this.portrait.compositeCanvas);
			this.draw();
		}
		tick(deltaMs) {
			if (this.offscreen) return;
			const p = this.portrait;
			let mouseGaze = null;
			if (this.opts.mouseTracking && this.mouse) {
				const r = this.canvas.getBoundingClientRect();
				mouseGaze = this.generator.calculateEyeGazeFromMouse(this.mouse.x, this.mouse.y, r.left + r.width / 2, r.top + r.height / 2, this.opts.trackingBounds === "self" ? this.opts.size : 300);
			}
			if (!this.opts.blink) {
				if (p.blinkState.isBlinking) {
					p.blinkState.isBlinking = false;
					p.blinkState.progress = 0;
				}
				p.blinkState.nextBlinkTime = Math.max(p.blinkState.nextBlinkTime, 500);
			}
			const dirty = this.generator.updatePortraitAnimation(p, deltaMs, { mouseGaze });
			let glitchDirty = false;
			if (this.glitchEnvelope > .01) {
				this.glitchEnvelope *= Math.exp(-deltaMs / 180);
				glitchDirty = true;
			} else if (this.glitchEnvelope !== 0) {
				this.glitchEnvelope = 0;
				glitchDirty = true;
			}
			if (dirty || glitchDirty || this.opts.glitch > .05) this.draw();
		}
		/** Draw the composite, with displaced RGB-fringed bands while glitching. */
		draw() {
			const ctx = this.canvas.getContext("2d");
			const frame = this.portrait.compositeCanvas;
			if (!ctx || !frame) return;
			const size = this.opts.size;
			ctx.clearRect(0, 0, size, size);
			ctx.imageSmoothingEnabled = false;
			const scale = Math.min(size / frame.width, size / frame.height);
			const w = frame.width * scale, h = frame.height * scale;
			const x = (size - w) / 2, y = (size - h) / 2;
			ctx.drawImage(frame, x, y, w, h);
			const glitch = Math.max(this.glitchEnvelope, this.opts.glitch);
			if (glitch < .05) return;
			const now = performance.now();
			if (now - this.glitchLayoutTime > 66) {
				this.glitchLayoutTime = now;
				const n = 2 + Math.floor(Math.random() * 3);
				this.glitchBands = Array.from({ length: n }, () => ({
					y: Math.random(),
					h: .04 + Math.random() * .12,
					dx: (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)),
					tint: Math.random() < .4 ? Math.random() < .5 ? "rgba(255,60,60,0.85)" : "rgba(60,255,255,0.85)" : null
				}));
			}
			for (const band of this.glitchBands) {
				const sy = Math.floor(band.y * frame.height);
				const sh = Math.max(1, Math.floor(band.h * frame.height));
				if (sy + sh > frame.height) continue;
				const dxPx = Math.round(band.dx * glitch) * scale;
				if (dxPx === 0) continue;
				const dy = y + sy * scale, dh = sh * scale;
				ctx.drawImage(frame, 0, sy, frame.width, sh, x + dxPx, dy, w, dh);
				if (band.tint) {
					ctx.save();
					ctx.globalCompositeOperation = "multiply";
					ctx.globalAlpha = Math.min(.5, glitch * .5);
					ctx.fillStyle = band.tint;
					ctx.fillRect(x, dy, w, dh);
					ctx.restore();
				}
			}
		}
	};
	var F = (eyebrows, mouth) => ({
		eyebrows,
		mouth
	});
	var MOODS = {
		dead: {
			AGGRESSIVE: F("furrowed", "frown"),
			CAUTIOUS: F("sad", "frown"),
			COWARDLY: F("raised", "frown"),
			RECKLESS: F("furrowed", "frown")
		},
		hit: {
			AGGRESSIVE: F("furrowed", "frown"),
			CAUTIOUS: F("raised", "frown"),
			COWARDLY: F("sad", "frown"),
			RECKLESS: F("furrowed", "neutral")
		},
		critical: {
			AGGRESSIVE: F("furrowed", "frown"),
			CAUTIOUS: F("raised", "frown"),
			COWARDLY: F("sad", "frown"),
			RECKLESS: F("neutral", "smile")
		},
		winning: {
			AGGRESSIVE: F("one_raised", "smile"),
			CAUTIOUS: F("neutral", "smile"),
			COWARDLY: F("raised", "smile"),
			RECKLESS: F("raised", "smile")
		},
		losing: {
			AGGRESSIVE: F("furrowed", "frown"),
			CAUTIOUS: F("sad", "frown"),
			COWARDLY: F("sad", "frown"),
			RECKLESS: F("furrowed", "neutral")
		},
		idle: {
			AGGRESSIVE: F("neutral", "smile"),
			CAUTIOUS: F("neutral", "neutral"),
			COWARDLY: F("neutral", "neutral"),
			RECKLESS: F("one_raised", "smile")
		}
	};
	/** The face a character of this personality pulls in this situation. */
	function expressionForMood(state, personality = "CAUTIOUS") {
		if (state.isDead) return MOODS.dead[personality];
		if (state.justHit) return MOODS.hit[personality];
		if (state.health !== void 0 && state.health < .25) return MOODS.critical[personality];
		if (state.isWinning) return MOODS.winning[personality];
		if (state.isWinning === false) return MOODS.losing[personality];
		return MOODS.idle[personality];
	}
	// src/core/WarmQueue.ts
	/**
	* A warm-up queue: slow work cut into pieces and fed to frames a few milliseconds at a time.
	*
	* Making a face takes several milliseconds on a slow phone, and a match start wants a dozen of them. Made at once
	* they freeze the page; made the moment each is first shown they hitch the fight. Queue them instead, and call
	* tick() once a frame: it runs pieces until its budget is spent and leaves the rest for the next frame.
	*
	*   const queue = new WarmQueue();
	*   const build = LivingFace.begin(params);                  // a face, a layer a piece
	*   queue.add(build.step, () => faces.set(key, build.face));
	*   queue.add(() => { stills.set(key, generatePortraitCanvas(seed)); });   // one piece of its own
	*   // every frame, after the game has drawn:
	*   queue.tick(4);                                            // at most about 4 ms of it
	*
	* A job is a function that does one piece and returns true while there is more to do. Jobs run in the order they
	* were added, each to its end before the next.
	*/
	var WarmQueue = class {
		/** `now`: the clock tick() measures its budget with (ms); the page's own by default. */
		constructor(now = clock) {
			this.now = now;
			this.hold = false;
			this.stats = {
				pieces: 0,
				done: 0,
				failed: 0,
				ticks: 0,
				lastMs: 0,
				worstTickMs: 0,
				worstPieceMs: 0
			};
			this.lastError = null;
			this.jobs = [];
			this.head = 0;
		}
		/** Jobs waiting, the one in hand included. */
		get size() {
			return this.jobs.length - this.head;
		}
		/** Add work at the end of the line. `done` is called once, right after its last piece. */
		add(job, done) {
			this.jobs.push({
				job,
				done
			});
		}
		/**
		* Run pieces until `budgetMs` has passed, then stop: the rest waits for the next call. A piece in hand is never
		* cut short, so one call can run over by one piece; with anything waiting it always runs at least one. Gives
		* the number of pieces it ran.
		*/
		tick(budgetMs = 4) {
			if (this.hold || this.head >= this.jobs.length) return 0;
			const t0 = this.now();
			let last = t0, ran = 0;
			do {
				const w = this.jobs[this.head];
				let more = false, failed = false;
				try {
					more = w.job() === true;
				} catch (e) {
					failed = true;
					this.lastError = e;
				}
				const t = this.now();
				if (t - last > this.stats.worstPieceMs) this.stats.worstPieceMs = t - last;
				last = t;
				ran++;
				if (!more) {
					this.jobs[this.head++] = void 0;
					if (failed) this.stats.failed++;
					else {
						this.stats.done++;
						if (w.done) w.done();
					}
				}
			} while (this.head < this.jobs.length && last - t0 < budgetMs);
			if (this.head >= this.jobs.length) {
				this.jobs.length = 0;
				this.head = 0;
			} else if (this.head > 64) {
				this.jobs.splice(0, this.head);
				this.head = 0;
			}
			const took = this.now() - t0;
			this.stats.pieces += ran;
			this.stats.ticks++;
			this.stats.lastMs = took;
			if (took > this.stats.worstTickMs) this.stats.worstTickMs = took;
			return ran;
		}
		/** Forget everything waiting (a screen left behind). */
		clear() {
			this.jobs.length = 0;
			this.head = 0;
		}
	};
	// src/portrait/LivingFace.ts
	/**
	* The living face: what a face is doing at a moment, and a portrait that shows it.
	*
	* Built for the pilots in Scrapship.io, where faces on the HUD and the news desk needed to feel alive.
	* AnimatedPortraitPlayer animates with Math.random and frame deltas, so two pages never show the same
	* blink and nothing can be tested. Here:
	*
	* - `lifeAt(seed, now, cue)` is a pure function of the seed and the clock: every page shows the same blink, a held
	*   frame is the same frame every time, and node can test it. Whole pixels only.
	* - `LivingFace` draws it: the bundle's layered portrait, repainting only the layer that changed and putting the
	*   picture together again only when something moved, so a face at rest costs a few sums a frame. The head moves as
	*   one piece (the layered portrait's own parallax slides hat, hair and face a pixel apart on a slow turn), and the
	*   light stays put as it turns.
	*   Damage is one layer: `setDamage(level)` repaints it, so a pilot keeps one face through a whole fight.
	* - `LivingFacePool` keeps up to 16 alive at once for a page full of faces, and can build them a piece a frame
	*   (`warm`, `tick`, `hold`) so a match start or a new face never costs a frame.
	* - `LivingFace.begin` builds one a layer a step, for a WarmQueue or a loop of the host's own.
	* - `mouthOpenFor` / `mouthAt`: lip sync by letter. `pointerLook`: eyes on the pointer, then back to their own life.
	*/
	var unit = (seed, n, salt) => {
		let h = (seed ^ Math.imul(n + 1, 2654435761) ^ Math.imul(salt + 1, 2146121005)) >>> 0;
		h = Math.imul(h ^ h >>> 16, 2246822507);
		h = Math.imul(h ^ h >>> 13, 3266489909);
		return ((h ^ h >>> 16) >>> 0) / 4294967296;
	};
	var BLINK_MS = 3400;
	var GLANCE_MS = 2600;
	var MOOD_MS = 6500;
	var FLINCH_MS = 520;
	var clampI = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
	/** One blink, ms after it starts: the lid shuts in 70, holds 40, opens in 120. */
	function lidOf(dt) {
		if (!(dt >= 0 && dt < 230)) return 0;
		const p = dt < 70 ? dt / 70 : dt < 110 ? 1 : 1 - (dt - 110) / 120;
		const e = p * p * (3 - 2 * p);
		return e >= .85 ? 2 : e > .35 ? 1 : 0;
	}
	var maxLid = (a, b) => a > b ? a : b;
	/** What the face of this seed is doing at `now` (ms), told `cue`. Pure: same arguments, same answer. */
	function lifeAt(seed, now, cue = {}) {
		seed = seed >>> 0;
		const openOf = clampI((cue.open || 0) * 5, 0, 4);
		if (cue.calm) {
			const l = cue.shut ? 2 : 0;
			return {
				lid: l,
				lidR: l,
				down: false,
				gx: 0,
				hx: 0,
				hy: 0,
				by: 0,
				open: openOf,
				brows: cue.brows || "neutral",
				mouth: cue.mouth || "neutral"
			};
		}
		const t = Math.max(0, +now || 0) + unit(seed, 0, 9) * 6e4, sec = t / 1e3;
		const bn = Math.floor(t / BLINK_MS), bd = t - bn * BLINK_MS - (300 + unit(seed, bn, 1) * 2300);
		let lid = maxLid(lidOf(bd), unit(seed, bn, 2) < .15 ? lidOf(bd - 310) : 0);
		if (cue.blinkAt != null) lid = maxLid(lid, lidOf(now - cue.blinkAt));
		let gx = 0, hx = 0, hy = 0, down = false;
		if (cue.look) {
			gx = clampI(cue.look.x, -1, 1);
			down = cue.look.y > .5 && cue.look.lids !== false;
			hx = clampI(cue.look.x * 1.4, -2, 2);
			hy = cue.look.y > .5 ? 1 : 0;
		} else {
			const gn = Math.floor(t / GLANCE_MS), r = unit(seed, gn, 3), dur = 450 + unit(seed, gn, 5) * 700, gd = t - gn * GLANCE_MS - unit(seed, gn, 4) * 1200;
			const side = r < (cue.talking ? .1 : .34), low = !side && !cue.talking && r < .42, dir = unit(seed, gn, 6) < .5 ? -1 : 1;
			if (side && gd >= 0 && gd < dur) gx = dir;
			if (side && gd >= 90 && gd < dur + 90) hx = dir;
			if (low && gd >= 0 && gd < dur) {
				down = true;
				hy = gd >= 90 ? 1 : 0;
			}
		}
		const p1 = unit(seed, 0, 11) * 6.283, p2 = unit(seed, 0, 12) * 6.283;
		const sway = Math.sin(sec * .31 + p1) + Math.sin(sec * .73 + p1 * 1.7), nod = Math.sin(sec * .27 + p2) + Math.sin(sec * .61 + p2 * 1.3);
		if (!cue.look) {
			hx += sway > 1.45 ? 1 : sway < -1.45 ? -1 : 0;
			if (nod > 1.5) hy += 1;
		}
		const by = cue.breath === false ? 0 : Math.sin(sec * 2.1 + unit(seed, 0, 13) * 6.283) > .55 ? 1 : 0;
		let brows = cue.brows || null, mouth = cue.mouth || null;
		if (!brows && !mouth && (cue.dmg ?? 0) > 0) {
			brows = cue.dmg >= 3 ? "sad" : "furrowed";
			mouth = cue.dmg >= 2 ? "frown" : "neutral";
		}
		if (!brows && !mouth && !cue.talking) {
			const en = Math.floor(t / MOOD_MS), r = unit(seed, en, 7), ed = t - en * MOOD_MS - unit(seed, en, 8) * 3e3;
			if (ed >= 0 && ed < 900 + unit(seed, en, 10) * 900) {
				if (r < .18) brows = "raised";
				else if (r < .3) {
					brows = "one_raised";
					mouth = "smile";
				} else if (r < .4) mouth = "smile";
			}
		}
		const fd = cue.hitAt != null ? now - cue.hitAt : -1;
		if (fd >= 0 && fd < 520) {
			const ft = fd / 520, decay = Math.exp(-4.5 * ft), amp = 3 * decay * Math.cos(ft * Math.PI * 5);
			const a = unit(seed, Math.floor(cue.hitAt) | 0, 14) * 6.283;
			hx += Math.round(Math.cos(a) * amp);
			hy += Math.round(Math.sin(a) * .5 * amp + decay * .8);
			if (fd < 170) lid = 2;
			if (!cue.brows) brows = "furrowed";
			if (!cue.mouth) mouth = "frown";
		}
		if (down && !lid) lid = 1;
		if (cue.shut) {
			lid = 2;
			down = false;
			gx = 0;
		}
		const lidR = cue.wink ? 2 : lid;
		return {
			lid,
			lidR,
			down: down && lid < 2,
			gx: lid ? 0 : gx,
			hx: clampI(hx, -3, 3),
			hy: clampI(hy, -2, 2),
			by,
			open: openOf,
			brows: brows || "neutral",
			mouth: mouth || "neutral"
		};
	}
	/**
	* How open the mouth is for a letter. The portrait's five mouth openings are SHAPES, not sizes in order: 0 shut,
	* 0.2 a round dark O (it looks widest), 0.4 a small gap, 0.6 the teeth, 0.8 teeth and tongue. So: wide on A, teeth
	* on E and I, round on O and U, shut on M, B and P and between words, the small gap on any other letter or digit.
	*/
	var MOUTH_SHAPES = {
		A: .8,
		E: .6,
		I: .6,
		O: .2,
		U: .2,
		M: 0,
		B: 0,
		P: 0
	};
	function mouthOpenFor(ch) {
		const c = (ch ?? "").toUpperCase();
		if (!c) return 0;
		const v = MOUTH_SHAPES[c];
		return v != null ? v : /[A-Z0-9]/.test(c) ? .4 : 0;
	}
	/** The mouth while `line` is said, `shown` letters in (the letter being said is the last one shown). */
	function mouthAt(line, shown) {
		if (!line || shown <= 0) return 0;
		return mouthOpenFor(line[Math.min(line.length, shown) - 1]);
	}
	/** A finger counts this long after it last moved, a mouse this long. */
	var TOUCH_HOLD_MS = 2500;
	var MOUSE_HOLD_MS = 2e4;
	/**
	* Where a face whose middle is at (cx, cy), `size` across, looks to meet the pointer: a cue's look, or null when
	* there is no pointer to follow (none yet, or it went quiet), and the face goes back to its own life.
	* lids: false keeps the eyes open as the head dips (controls usually sit under a face).
	*/
	function pointerLook(p, cx, cy, size, now, lids = false) {
		if (!p || now - p.at > (p.touch ? 2500 : 2e4)) return null;
		const c = (v) => Math.max(-1, Math.min(1, v / (size * .9)));
		return {
			x: c(p.x - cx),
			y: c(p.y - cy),
			lids
		};
	}
	var LIDS = [
		0,
		.6,
		1
	];
	var HEAD = {
		face: 1,
		eyeSockets: 1,
		eyeIris: 1,
		features: 1,
		facialHair: 1,
		damage: 1,
		frontHair: 1,
		headwear: 1,
		accessories: 1
	};
	var levelOf = (v) => Math.max(0, Math.min(3, v | 0));
	/** One face alive: `at(now, cue)` gives its 64x64 canvas at that moment. Needs a canvas (a page, or node-canvas). */
	var LivingFace = class LivingFace {
		/**
		* `built`: a layered portrait already made for these params and options (LivingFace.begin passes the one it
		* built a piece at a time); left out, the face is built here in one go.
		*/
		constructor(params, opts = {}, built) {
			this.state = null;
			this.used = 0;
			this.composites = 0;
			this.repaints = 0;
			this.hitAt = null;
			this.stale = false;
			this.seed = params.seed >>> 0;
			this.generator = new CharacterPortraitGenerator(params.seed);
			this.portrait = built ?? this.generator.generateAnimatedPortrait(opts.bare ? {
				...params,
				backgroundType: "none"
			} : params);
			this.level = levelOf(params.damage);
		}
		/**
		* The same face built a piece at a time: call step() until it gives false (a layer a call, 13 calls), then
		* `face` is the LivingFace. For work spread over frames: `queue.add(build.step, () => use(build.face))`.
		*/
		static begin(params, opts = {}) {
			const build = new CharacterPortraitGenerator(params.seed).beginAnimatedPortrait(opts.bare ? {
				...params,
				backgroundType: "none"
			} : params);
			let face = null;
			return {
				get left() {
					return build.left;
				},
				get face() {
					return face;
				},
				step: () => {
					const more = build.step();
					if (!more && !face && build.portrait) face = new LivingFace(params, opts, build.portrait);
					return more;
				}
			};
		}
		get canvas() {
			return this.portrait.compositeCanvas;
		}
		/** The damage level the face shows: 0 clean to 3 heavy. */
		get damage() {
			return this.level;
		}
		/**
		* Show another damage level (0 to 3). Only the damage layer is painted again; the face is not built again, and
		* the picture is the one a face built at that level shows. The next at() puts it together.
		*/
		setDamage(level) {
			const d = levelOf(level);
			if (d === this.level) return;
			this.level = d;
			this.generator.regenerateDamageLayer(this.portrait, d);
			this.repaints++;
			this.stale = true;
		}
		layer(type) {
			return this.portrait.layers.find((l) => l.type === type);
		}
		paint(type, fn) {
			if (this.generator.repaintLayer(this.portrait, type, fn)) this.repaints++;
		}
		/**
		* The face at `now` (ms), told `cue`. `hit: true` starts a flinch at this moment (and again while hits keep
		* coming), for callers that only know "hit this frame"; `cue.hitAt` gives the moment yourself.
		* `damage` (0 to 3), when given, is setDamage(damage) first: the marks on the face. (`cue.dmg` is the mood.)
		*/
		at(now, cue = {}, damage) {
			const t0 = started();
			this.used = now;
			if (damage != null) this.setDamage(damage);
			if (cue.hit && (this.hitAt == null || now - this.hitAt >= 520 || now < this.hitAt)) this.hitAt = now;
			const s = lifeAt(this.seed, now, cue.hitAt == null && this.hitAt != null ? {
				...cue,
				hitAt: this.hitAt
			} : cue);
			const was = this.state, P = this.portrait, gen = this.generator;
			let dirty = !was || this.stale;
			this.stale = false;
			if (!was || s.lid !== was.lid || s.lidR !== was.lidR || s.down !== was.down || s.gx !== was.gx) {
				this.paint("eyeSockets", (buf) => gen.renderEyeSocketsWithBlink(buf, P.derived, LIDS[s.lid], LIDS[s.lidR], s.down));
				this.paint("eyeIris", (buf) => {
					if (s.lid && s.lidR) return false;
					gen.renderEyeIris(buf, P.derived, s.gx, 0);
				});
				if (!s.lid !== !s.lidR) this.layer("eyeIris").canvas.getContext("2d").clearRect(s.lid ? 0 : 32, 0, 32, 64);
				dirty = true;
			}
			if (!was || s.brows !== was.brows || s.mouth !== was.mouth || s.open !== was.open) {
				P.expressionState.eyebrows = s.brows;
				P.expressionState.mouth = s.mouth;
				P.expressionState.mouthOpenProgress = s.open / 5;
				gen.regenerateFeaturesLayer(P);
				this.repaints++;
				dirty = true;
			}
			const turn = clampI(s.hx, -2, 2);
			if (was ? turn !== clampI(was.hx, -2, 2) : turn !== 0) {
				gen.regenerateFaceLayer(P, gen.adjustLightForHeadTurn(DEFAULT_LIGHT_DIRECTION, turn * Math.PI / 20, 0));
				this.repaints++;
				dirty = true;
			}
			if (!was || s.hx !== was.hx || s.hy !== was.hy || s.by !== was.by) {
				for (const l of P.layers) if (HEAD[l.type]) {
					l.offsetX = s.hx;
					l.offsetY = s.hy;
				} else if (l.type === "backHair") {
					l.offsetX = Math.trunc(s.hx / 2);
					l.offsetY = s.hy;
				} else if (l.type === "body") {
					l.offsetX = 0;
					l.offsetY = s.by;
				}
				dirty = true;
			}
			if (dirty) {
				gen.compositeLayersToCanvas(P.layers, P.compositeCanvas);
				this.composites++;
			}
			this.state = s;
			spent(t0, "showMs");
			return P.compositeCanvas;
		}
	};
	/**
	* A page full of faces: up to `cap` alive at once (default 16). `face(key, params, now)` gives the living face
	* for a key, making it if there is room; when every one was drawn in the last `idleMs` it gives null and the caller
	* draws the still.
	*
	* Building a face is the dear part (several ms on a slow phone), so the pool can spread it:
	* - `hold = true`: face() never builds. It puts the face in the line and gives null (draw the still) until
	*   tick() has built it.
	* - `warm(key, params)`: put a face in the line ahead of need (a match start: every pilot).
	* - `tick(now, budgetMs)`: once a frame; builds what waits, a layer at a time, for about budgetMs.
	* A face is 13 small canvases (about 210 KB). When more faces take turns on screen than the cap, the one freed is
	* the next one asked for and every turn builds faces again: `stats.rebuilt` counts it; raise the cap.
	*/
	var LivingFacePool = class {
		constructor(cap = 16, idleMs = 400, queue = new WarmQueue()) {
			this.cap = cap;
			this.idleMs = idleMs;
			this.lives = /* @__PURE__ */ new Map();
			this.line = /* @__PURE__ */ new Set();
			this.gone = /* @__PURE__ */ new Set();
			this.clockNow = 0;
			this.hold = false;
			this.stats = {
				built: 0,
				dropped: 0,
				rebuilt: 0,
				nulls: 0
			};
			this.queue = queue;
		}
		get size() {
			return this.lives.size;
		}
		/** Faces waiting to be built. */
		get waiting() {
			return this.line.size;
		}
		/** Is this face alive (built and kept)? */
		has(key, opts = {}) {
			return this.lives.has(key + (opts.bare ? "|bare" : ""));
		}
		face(key, params, now, opts = {}) {
			const k = key + (opts.bare ? "|bare" : "");
			const had = this.lives.get(k);
			if (had) {
				had.used = now;
				return had;
			}
			this.clockNow = now;
			if (this.hold || this.line.has(k)) {
				this.enqueue(k, params, opts);
				this.stats.nulls++;
				return null;
			}
			if (!this.room(now)) {
				this.stats.nulls++;
				return null;
			}
			const L = new LivingFace(typeof params === "function" ? params() : params, opts);
			this.keep(k, L, now);
			return L;
		}
		/**
		* Put a face in the line to be built by tick(), ahead of the frame that shows it. true when it is alive already.
		*/
		warm(key, params, opts = {}) {
			const k = key + (opts.bare ? "|bare" : "");
			if (this.lives.has(k)) return true;
			this.enqueue(k, params, opts);
			return false;
		}
		/**
		* Once a frame: build what waits, a layer at a time, until about `budgetMs` has passed (WarmQueue.tick).
		* `now` is the clock face() is given. Gives the number of pieces it ran.
		*/
		tick(now, budgetMs = 4) {
			this.clockNow = now;
			return this.queue.tick(budgetMs);
		}
		clear() {
			this.lives.clear();
			this.line.clear();
		}
		/** Room for one more: under the cap, or the face nobody drew for longest (and not in the last idleMs) is freed. */
		room(now) {
			if (this.lives.size < this.cap) return true;
			let old = null;
			for (const [kk, v] of this.lives) if (v.used < now - this.idleMs && (old == null || v.used < this.lives.get(old).used)) old = kk;
			if (old == null) return false;
			this.lives.delete(old);
			this.stats.dropped++;
			if (this.gone.size > 512) this.gone.clear();
			this.gone.add(old);
			return true;
		}
		keep(k, L, now) {
			L.used = now;
			this.lives.set(k, L);
			this.stats.built++;
			if (this.gone.delete(k)) this.stats.rebuilt++;
		}
		enqueue(k, params, opts) {
			if (this.line.has(k)) return;
			this.line.add(k);
			let build = null;
			this.queue.add(() => {
				if (!this.line.has(k)) return false;
				if (!build) {
					if (this.lives.has(k) || !this.room(this.clockNow)) {
						this.line.delete(k);
						return false;
					}
					build = LivingFace.begin(typeof params === "function" ? params() : params, opts);
				}
				if (build.step()) return true;
				this.line.delete(k);
				if (build.face && !this.lives.has(k) && this.lives.size < this.cap) this.keep(k, build.face, this.clockNow);
				return false;
			});
		}
	};
	// src/damage/damageLevel.ts
	/**
	* damageLevel — the ONE HP-fraction → battle-damage level (0–3) mapping,
	* shared by every avatar renderer.
	*
	* The walker's baked blood/bruise/tear buckets and the portrait's face
	* damage both read it, so they can never disagree. Bucketed so a frame
	* set only re-renders a few times per fight.
	*
	* PURE — no DOM, no RNG. Mark vocabulary for both painters lives in
	* `faceDamage.ts` (cheek cut → socket bruise → mottled black eye on ONE side).
	*/
	function damageLevelFor(hp, maxHp) {
		if (!(maxHp > 0) || !Number.isFinite(hp)) return 0;
		const f = hp / maxHp;
		return f > .66 ? 0 : f > .4 ? 1 : f > .18 ? 2 : 3;
	}
	// src/body/AvatarWalkerGenerator.ts
	/**
	* AvatarWalkerGenerator — procedural walking pilot art.
	*
	* Produces plain <canvas> frames, like the other generators, so it
	* is unit-testable and can be consumed by any renderer.
	*
	* **Production runtime** uses the **side** view only: all locomotion / combat
	* frames face RIGHT; the runtime sprite flips horizontally for left.
	*
	* **Orthogonal idle views** (`generateOrthoFrames`) add front / back / top
	* idle turnarounds — same identity, garment family, gender build, and damage
	* vocabulary.
	*
	* The walker consumes a `WalkerLook`
	* from the canonical identity adapter (`walkerAppearanceOf`) — never a
	* hand-built appearance. It renders:
	* - garment SILHOUETTE FAMILIES (slim/layered/suit/bulk/drape) with ≤3px
	*   per-garment accents, across every pose (idle, walk×4, guard/jab/stagger)
	* - GENDER builds (male +1px shoulder / female −1px shoulder +1px hip +
	*   2px chest hint / androgynous neutral)
	* - the readable ACCESSORY subset (glasses/shades/visor/goggles/eyepatch/
	*   earring/mask/monocle/cigar/necklace/nose_ring)
	* - garment color through `getClothingPalette(clothingColor)` — the job
	*   hand-map is gone.
	* Head/body proportions, anchors and frame count for the SIDE sheet are
	* UNCHANGED — ortho views are additive.
	*
	* Colors resolve through the portrait palette system so the walker matches
	* the portrait exactly. When the palette JSON hasn't been injected yet the
	* synth fallbacks below keep generation from throwing.
	*/
	var FALLBACK_SKIN_BASE = {
		pale: "#e8c8a8",
		fair: "#e0bd98",
		light: "#ddb890",
		medium: "#c89868",
		tan: "#b07a48",
		olive: "#a07850",
		brown: "#8a5a34",
		dark: "#8a5a34",
		deep: "#5e3a20"
	};
	var FALLBACK_HAIR_BASE = {
		black: "#2a2a2e",
		brown: "#685030",
		auburn: "#6a3820",
		blonde: "#c8a860",
		ginger: "#b05a28",
		gray: "#8a8a8a",
		white: "#d8d8d8",
		cyan: "#40b0c0",
		purple: "#7a4aa0",
		pink: "#c86aa0",
		red: "#a83828",
		blue: "#3a5aa0"
	};
	var FALLBACK_CLOTHING_BASE = {
		pirate_red: "#a03030",
		pirate_black: "#2c2c30",
		pirate_brown: "#6a4a2a",
		military_blue: "#35507a",
		military_gray: "#566070",
		civilian_brown: "#7a5a3a",
		civilian_blue: "#3a5a7a",
		civilian_green: "#3a6a40",
		miner_orange: "#b06a20",
		miner_yellow: "#b0902a",
		smuggler_dark: "#303038",
		hunter_leather: "#6a4a2a",
		neutral: "#585858"
	};
	var PANTS$1 = "#34343c";
	var PANTS_OUTLINE = "#16161c";
	var BOOT = "#1e1e26";
	function synthSkin(base) {
		return {
			highlight: lightenColor(base, .22),
			base,
			shadow: darkenColor(base, .22),
			deep: darkenColor(base, .42),
			outline: darkenColor(base, .62)
		};
	}
	function synthHair(base) {
		return {
			highlight: lightenColor(base, .28),
			base,
			shadow: darkenColor(base, .28),
			outline: darkenColor(base, .55)
		};
	}
	function synthClothing(primary) {
		return {
			primary,
			secondary: lightenColor(primary, .16),
			accent: lightenColor(primary, .34),
			outline: darkenColor(primary, .5)
		};
	}
	function normalizeClothing(p) {
		return {
			primary: p.primary,
			secondary: p.secondary,
			accent: p.accent,
			outline: p.outline ?? darkenColor(p.primary, .5)
		};
	}
	function resolveSkin(key) {
		if (PortraitPalettesData.isLoaded()) return getSkinPalette(key);
		return synthSkin(FALLBACK_SKIN_BASE[key] ?? FALLBACK_SKIN_BASE.medium);
	}
	function resolveHair(key) {
		if (PortraitPalettesData.isLoaded()) return getHairPalette(key);
		return synthHair(FALLBACK_HAIR_BASE[key] ?? FALLBACK_HAIR_BASE.brown);
	}
	/** colorway-driven — `getClothingPalette(clothingColor)`, no job map. */
	function resolveClothing(colorway) {
		if (PortraitPalettesData.isLoaded()) return normalizeClothing(getClothingPalette(colorway));
		return synthClothing(FALLBACK_CLOTHING_BASE[colorway] ?? FALLBACK_CLOTHING_BASE.neutral);
	}
	function buildOf(gender) {
		if (gender === "male") return {
			shoulder: 1,
			hip: 0,
			chest: false
		};
		if (gender === "female") return {
			shoulder: -1,
			hip: 1,
			chest: true
		};
		return {
			shoulder: 0,
			hip: 0,
			chest: false
		};
	}
	/** Exact gold of the left-ear stud (`accessories()` earring pixel). */
	var EARRING_GOLD = {
		r: 232,
		g: 200,
		b: 96
	};
	/** True when a right-facing frame has the left-ear stud baked in. */
	function walkerFrameHasEarring(src) {
		const ctx = src.getContext("2d");
		if (!ctx) return false;
		const { data } = ctx.getImageData(8, 6, 3, 8);
		for (let i = 0; i < data.length; i += 4) if (data[i] === EARRING_GOLD.r && data[i + 1] === EARRING_GOLD.g && data[i + 2] === EARRING_GOLD.b) return true;
		return false;
	}
	/**
	* Horizontal flip that keeps a left-ear stud on the LEFT of the sprite.
	* flipX of a baked stud would put it on the face (the other ear). We flip
	* the body, then swap the stud back to x=9 so walking left doesn't pierce
	* both ears.
	*/
	function flipWalkerKeepEarringLeft(src) {
		const W = src.width;
		const H = src.height;
		const out = document.createElement("canvas");
		out.width = W;
		out.height = H;
		const ctx = out.getContext("2d");
		ctx.imageSmoothingEnabled = false;
		ctx.translate(W, 0);
		ctx.scale(-1, 1);
		ctx.drawImage(src, 0, 0);
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		const img = ctx.getImageData(0, 0, W, H);
		const d = img.data;
		const fromX = W - 1 - 9;
		const toX = 9;
		const isGold = (idx) => d[idx] === EARRING_GOLD.r && d[idx + 1] === EARRING_GOLD.g && d[idx + 2] === EARRING_GOLD.b;
		for (let y = 0; y < H; y++) {
			const fi = (y * W + fromX) * 4;
			if (!isGold(fi)) continue;
			const ti = (y * W + toX) * 4;
			for (let c = 0; c < 4; c++) {
				const tmp = d[ti + c];
				d[ti + c] = d[fi + c];
				d[fi + c] = tmp;
			}
		}
		ctx.putImageData(img, 0, 0);
		return out;
	}
	/** Frames in the smooth stride (generateStride). */
	var STRIDE_FRAMES = 8;
	/**
	* The smooth stride's poses from a walk cycle's keys (from Scrapship's walk):
	* each key, then the pose half way to the next, in whole pixels, so legs and arms swing through twice as many
	* frames. With the four walk keys a foot is down on frames 0 and 4.
	*/
	function smoothWalkPoses(keys) {
		const out = [];
		keys.forEach((p, i) => {
			const q = keys[(i + 1) % keys.length];
			const m = {};
			const pr = p, qr = q;
			for (const k of Object.keys(p)) m[k] = Math.round(((pr[k] || 0) + (qr[k] || 0)) / 2 + (p.bob < q.bob ? -.01 : .01));
			out.push(p, m);
		});
		return out;
	}
	/**
	* The sea hats, drawn on the 24 x 28 body as the hat nearest in shape: at this size a bicorne and a cocked hat read
	* as a tricorn, a ship's cap as a cap, a kerchief as a bandana. The colour still comes from the person.
	*/
	var WALKER_HAT = {
		bicorne: "tricorn",
		admiral_hat: "tricorn",
		captain_cap: "cap",
		kerchief: "bandana"
	};
	function walkerFit(a) {
		const hat = Object.prototype.hasOwnProperty.call(WALKER_HAT, a.headwear) ? WALKER_HAT[a.headwear] : void 0;
		return hat ? {
			...a,
			headwear: hat
		} : a;
	}
	var AvatarWalkerGenerator = class AvatarWalkerGenerator {
		static {
			this.FRAME_W = 24;
		}
		static {
			this.FRAME_H = 28;
		}
		static {
			this.HIP_X = 11;
		}
		static {
			this.HIP_Y = 20;
		}
		static {
			this.FOOT_Y = 27;
		}
		static {
			this.SHOULDER_Y = 13;
		}
		static {
			this.WALK_POSES = [
				{
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 1,
					frontArm: -2,
					backArm: 2
				},
				{
					bob: -1,
					frontLeg: 0,
					backLeg: 0,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				{
					bob: 0,
					frontLeg: -3,
					backLeg: 3,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 2,
					backArm: -2
				},
				{
					bob: -1,
					frontLeg: 0,
					backLeg: 0,
					frontLegLift: 0,
					backLegLift: 1,
					frontArm: 0,
					backArm: 0
				}
			];
		}
		static {
			this.IDLE_POSE = {
				bob: 0,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: 0,
				backArm: 0
			};
		}
		static {
			this.IDLE_BREATHE_POSE = {
				bob: -1,
				headBob: 1,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: 0,
				backArm: 0
			};
		}
		static {
			this.IDLE_SHIFT_POSE = {
				bob: 0,
				frontLeg: 2,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 1,
				frontArm: 1,
				backArm: -1
			};
		}
		static {
			this.STOP_SETTLE_POSE = {
				bob: 0,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -1,
				backArm: 0
			};
		}
		static {
			this.TURN_PIVOT_POSE = {
				bob: 1,
				frontLeg: 0,
				backLeg: 0,
				frontLegLift: 1,
				backLegLift: 0,
				frontArm: 0,
				backArm: 0
			};
		}
		static {
			this.CLIMB_A_POSE = {
				bob: -1,
				frontLeg: 1,
				backLeg: -2,
				frontLegLift: 3,
				backLegLift: 0,
				frontArm: 1,
				backArm: -2,
				frontArmLift: 3
			};
		}
		static {
			this.CLIMB_B_POSE = {
				bob: -2,
				frontLeg: -2,
				backLeg: 1,
				frontLegLift: 0,
				backLegLift: 3,
				frontArm: -2,
				backArm: 1,
				backArmLift: 3
			};
		}
		static {
			this.LEAN_POSE = {
				bob: 1,
				frontLeg: 3,
				backLeg: -4,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -1,
				backArm: 3,
				backArmLift: 1
			};
		}
		static {
			this.SIP_A_POSE = {
				bob: 0,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -3,
				backArm: 0,
				frontArmLift: 5
			};
		}
		static {
			this.SIP_B_POSE = {
				bob: 0,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -1,
				backArm: 0,
				frontArmLift: 2
			};
		}
		static {
			this.CHAT_A_POSE = {
				bob: 0,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -4,
				backArm: 1,
				frontArmLift: 2
			};
		}
		static {
			this.CHAT_B_POSE = {
				bob: -1,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -2,
				backArm: 2,
				frontArmLift: 3
			};
		}
		static {
			this.DIG_A_POSE = {
				bob: 4,
				frontLeg: 3,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -2,
				backArm: 1,
				frontArmLift: -3
			};
		}
		static {
			this.DIG_B_POSE = {
				bob: 5,
				frontLeg: 3,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -4,
				backArm: 2,
				frontArmLift: -4
			};
		}
		static {
			this.SEARCH_A_POSE = {
				bob: 2,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -5,
				backArm: 1,
				frontArmLift: 1
			};
		}
		static {
			this.SEARCH_B_POSE = {
				bob: 3,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -3,
				backArm: 0,
				frontArmLift: -1
			};
		}
		static {
			this.WORK_A_POSE = {
				bob: 2,
				frontLeg: 2,
				backLeg: -3,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: 4,
				backArm: -1,
				frontArmLift: 3,
				backArmLift: 1
			};
		}
		static {
			this.WORK_B_POSE = {
				bob: 1,
				frontLeg: 2,
				backLeg: -3,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -6,
				backArm: 2,
				frontArmLift: 2
			};
		}
		static {
			this.WORK_C_POSE = {
				bob: 2,
				frontLeg: 2,
				backLeg: -3,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: 2,
				backArm: 0,
				frontArmLift: 2
			};
		}
		static {
			this.CONSOLE_A_POSE = {
				bob: 1,
				frontLeg: 1,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -4,
				backArm: -1,
				frontArmLift: 1
			};
		}
		static {
			this.CONSOLE_B_POSE = {
				bob: 1,
				frontLeg: 1,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -5,
				backArm: 0,
				frontArmLift: 2
			};
		}
		static {
			this.INSPECT_A_POSE = {
				bob: 1,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -3,
				backArm: 1,
				frontArmLift: 4
			};
		}
		static {
			this.INSPECT_B_POSE = {
				bob: 2,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -2,
				backArm: 1,
				frontArmLift: 3
			};
		}
		static {
			this.BOARD_A_POSE = {
				bob: 3,
				frontLeg: -2,
				backLeg: 2,
				frontLegLift: 2,
				backLegLift: 0,
				frontArm: -2,
				backArm: 1,
				frontArmLift: 1
			};
		}
		static {
			this.BOARD_B_POSE = {
				bob: 4,
				frontLeg: -3,
				backLeg: 1,
				frontLegLift: 1,
				backLegLift: 0,
				frontArm: -1,
				backArm: 0
			};
		}
		static {
			this.DOOR_A_POSE = {
				bob: 1,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -5,
				backArm: 0,
				frontArmLift: 2
			};
		}
		static {
			this.DOOR_B_POSE = {
				bob: 0,
				frontLeg: -2,
				backLeg: 2,
				frontLegLift: 1,
				backLegLift: 0,
				frontArm: -3,
				backArm: 1,
				frontArmLift: 1
			};
		}
		static {
			this.LIMP_WALK = [
				{
					bob: 1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 2,
					frontArm: -1,
					backArm: 1
				},
				{
					bob: 0,
					frontLeg: 0,
					backLeg: 0,
					frontLegLift: 0,
					backLegLift: 1,
					frontArm: 0,
					backArm: 0
				},
				{
					bob: 1,
					frontLeg: -1,
					backLeg: 2,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 1,
					backArm: -1
				},
				{
					bob: 0,
					frontLeg: 0,
					backLeg: 0,
					frontLegLift: 0,
					backLegLift: 1,
					frontArm: 0,
					backArm: 0
				}
			];
		}
		static {
			this.WIPE_A_POSE = {
				bob: 1,
				frontLeg: 1,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -5,
				backArm: 2,
				frontArmLift: 2
			};
		}
		static {
			this.WIPE_B_POSE = {
				bob: 1,
				frontLeg: 1,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -2,
				backArm: 3,
				frontArmLift: 2,
				backArmLift: 1
			};
		}
		static {
			this.TINKER_A_POSE = {
				bob: 2,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -3,
				backArm: -2,
				frontArmLift: 1,
				backArmLift: 1
			};
		}
		static {
			this.TINKER_B_POSE = {
				bob: 2,
				frontLeg: 1,
				backLeg: -1,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: -2,
				backArm: -3,
				frontArmLift: 2,
				backArmLift: 0
			};
		}
		static {
			this.CHEER_A_POSE = {
				bob: -1,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 0,
				backLegLift: 0,
				frontArm: 1,
				backArm: -1,
				frontArmLift: 6,
				backArmLift: 5
			};
		}
		static {
			this.CHEER_B_POSE = {
				bob: 0,
				frontLeg: 2,
				backLeg: -2,
				frontLegLift: 1,
				backLegLift: 0,
				frontArm: 2,
				backArm: -2,
				frontArmLift: 7,
				backArmLift: 6
			};
		}
		static {
			this.COMBAT_POSES = {
				guard: {
					bob: 1,
					frontLeg: 2,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -2,
					backArm: -2
				},
				jab: {
					bob: 0,
					frontLeg: -4,
					backLeg: 4,
					frontLegLift: 0,
					backLegLift: 1,
					frontArm: -6,
					backArm: 2
				},
				stagger: {
					bob: 1,
					frontLeg: -3,
					backLeg: 3,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 4,
					backArm: 4
				}
			};
		}
		static {
			this.MOVE_POSES = {
				punch_chamber: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 5,
					backArm: -3,
					frontArmLift: 2
				},
				punch_coil: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 7,
					backArm: -2,
					frontArmLift: 2
				},
				punch_smear: {
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -8,
					backArm: 3,
					frontArmLift: 3
				},
				punch_contact: {
					bob: -1,
					frontLeg: 3,
					backLeg: -4,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -12,
					backArm: 3,
					frontArmLift: 3
				},
				punch_retract: {
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -3,
					backArm: 0,
					frontArmLift: 2
				},
				punch_settle: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -1,
					backArm: -2,
					frontArmLift: 2
				},
				punchStraight_chamber: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 3,
					backArm: -2,
					frontArmLift: 4
				},
				punchStraight_coil: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 4,
					backArm: -1,
					frontArmLift: 4
				},
				punchStraight_smear: {
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -9,
					backArm: 2,
					frontArmLift: 4
				},
				punchStraight_contact: {
					bob: 0,
					frontLeg: 3,
					backLeg: -4,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -13,
					backArm: 2,
					frontArmLift: 5
				},
				punchStraight_retract: {
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -4,
					backArm: 0,
					frontArmLift: 4
				},
				punchStraight_settle: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 1,
					backArm: -1,
					frontArmLift: 3
				},
				punchUpper_chamber: {
					bob: 3,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 4,
					backArm: -2,
					frontArmLift: -2
				},
				punchUpper_coil: {
					bob: 4,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 5,
					backArm: -2,
					frontArmLift: -2
				},
				punchUpper_smear: {
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -6,
					backArm: 1,
					frontArmLift: 2
				},
				punchUpper_contact: {
					bob: -2,
					frontLeg: 3,
					backLeg: -4,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -7,
					backArm: 2,
					frontArmLift: 8
				},
				punchUpper_follow: {
					bob: -2,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -4,
					backArm: 1,
					frontArmLift: 10
				},
				punchUpper_settle: {
					bob: 1,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: -1,
					frontArmLift: 3
				},
				kick_chamber: {
					bob: 1,
					frontLeg: -1,
					backLeg: 3,
					frontLegLift: 3,
					backLegLift: 0,
					frontArm: 2,
					backArm: 2
				},
				kick_lift: {
					bob: 1,
					frontLeg: -3,
					backLeg: 3,
					frontLegLift: 5,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3
				},
				kick_coil: {
					bob: 0,
					frontLeg: -4,
					backLeg: 4,
					frontLegLift: 6,
					backLegLift: 0,
					frontArm: 3,
					backArm: 4,
					backArmLift: 1
				},
				kick_smear: {
					bob: 0,
					frontLeg: -8,
					backLeg: 4,
					frontLegLift: 5,
					backLegLift: 0,
					frontArm: 4,
					backArm: 4
				},
				kick_contact: {
					bob: 0,
					frontLeg: -10,
					backLeg: 4,
					frontLegLift: 5,
					backLegLift: 0,
					frontArm: 4,
					backArm: 5,
					backArmLift: 1
				},
				kick_retract: {
					bob: 0,
					frontLeg: -5,
					backLeg: 3,
					frontLegLift: 3,
					backLegLift: 0,
					frontArm: 2,
					backArm: 2
				},
				kick_plant: {
					bob: 1,
					frontLeg: -3,
					backLeg: 2,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 1,
					backArm: 1
				},
				kick_settle: {
					bob: 1,
					frontLeg: -2,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				kickSweep_chamber: {
					bob: 2,
					frontLeg: 1,
					backLeg: 3,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 2,
					backArm: 2,
					frontArmLift: 1,
					backArmLift: 1
				},
				kickSweep_lift: {
					bob: 3,
					frontLeg: 2,
					backLeg: 4,
					frontLegLift: 2,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 2,
					backArmLift: 1
				},
				kickSweep_coil: {
					bob: 5,
					frontLeg: 3,
					backLeg: 5,
					frontLegLift: 2,
					backLegLift: 0,
					frontArm: 5,
					backArm: 4,
					frontArmLift: 3,
					backArmLift: 2
				},
				kickSweep_smear: {
					bob: 4,
					frontLeg: -7,
					backLeg: 5,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 5,
					backArm: 5,
					frontArmLift: 3,
					backArmLift: 2
				},
				kickSweep_contact: {
					bob: 4,
					frontLeg: -11,
					backLeg: 5,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 6,
					backArm: 6,
					frontArmLift: 4,
					backArmLift: 3
				},
				kickSweep_retract: {
					bob: 3,
					frontLeg: -5,
					backLeg: 4,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 2,
					backArmLift: 1
				},
				kickSweep_plant: {
					bob: 2,
					frontLeg: -2,
					backLeg: 3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 1,
					backArm: 1,
					frontArmLift: 1
				},
				kickSweep_settle: {
					bob: 1,
					frontLeg: -1,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				kickRound_chamber: {
					bob: 0,
					frontLeg: -2,
					backLeg: 3,
					frontLegLift: 6,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					backArmLift: 1
				},
				kickRound_lift: {
					bob: -1,
					frontLeg: -3,
					backLeg: 3,
					frontLegLift: 7,
					backLegLift: 0,
					frontArm: 3,
					backArm: 4,
					backArmLift: 1
				},
				kickRound_coil: {
					bob: -1,
					frontLeg: -4,
					backLeg: 4,
					frontLegLift: 7,
					backLegLift: 0,
					frontArm: 4,
					backArm: 4,
					backArmLift: 2
				},
				kickRound_smear: {
					bob: -1,
					frontLeg: -7,
					backLeg: 4,
					frontLegLift: 8,
					backLegLift: 0,
					frontArm: 5,
					backArm: 5,
					backArmLift: 2
				},
				kickRound_contact: {
					bob: -1,
					frontLeg: -9,
					backLeg: 4,
					frontLegLift: 8,
					backLegLift: 0,
					frontArm: 5,
					backArm: 6,
					backArmLift: 2
				},
				kickRound_retract: {
					bob: 0,
					frontLeg: -6,
					backLeg: 3,
					frontLegLift: 5,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					backArmLift: 1
				},
				kickRound_plant: {
					bob: 1,
					frontLeg: -3,
					backLeg: 2,
					frontLegLift: 2,
					backLegLift: 0,
					frontArm: 1,
					backArm: 1
				},
				kickRound_settle: {
					bob: 1,
					frontLeg: -2,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				kickKnee_chamber: {
					bob: 0,
					frontLeg: -2,
					backLeg: 2,
					frontLegLift: 2,
					backLegLift: 0,
					frontArm: -1,
					backArm: 1
				},
				kickKnee_lift: {
					bob: -1,
					frontLeg: -3,
					backLeg: 2,
					frontLegLift: 4,
					backLegLift: 0,
					frontArm: -2,
					backArm: 0,
					frontArmLift: -1
				},
				kickKnee_coil: {
					bob: -1,
					frontLeg: -4,
					backLeg: 2,
					frontLegLift: 6,
					backLegLift: 0,
					frontArm: -3,
					backArm: 0,
					frontArmLift: -1
				},
				kickKnee_smear: {
					bob: -1,
					frontLeg: -5,
					backLeg: 2,
					frontLegLift: 7,
					backLegLift: 0,
					frontArm: -4,
					backArm: 1,
					frontArmLift: -2
				},
				kickKnee_contact: {
					bob: -1,
					frontLeg: -5,
					backLeg: 2,
					frontLegLift: 7,
					backLegLift: 0,
					frontArm: -5,
					backArm: 1,
					frontArmLift: -2
				},
				kickKnee_retract: {
					bob: 0,
					frontLeg: -3,
					backLeg: 2,
					frontLegLift: 3,
					backLegLift: 0,
					frontArm: -2,
					backArm: 1
				},
				kickKnee_plant: {
					bob: 1,
					frontLeg: -2,
					backLeg: 2,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: -1,
					backArm: 0
				},
				kickKnee_settle: {
					bob: 1,
					frontLeg: -2,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				kickAxe_chamber: {
					bob: 0,
					frontLeg: -1,
					backLeg: 3,
					frontLegLift: 4,
					backLegLift: 0,
					frontArm: 2,
					backArm: 2
				},
				kickAxe_lift: {
					bob: -1,
					frontLeg: -2,
					backLeg: 3,
					frontLegLift: 7,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					backArmLift: 1
				},
				kickAxe_coil: {
					bob: -2,
					frontLeg: -3,
					backLeg: 4,
					frontLegLift: 9,
					backLegLift: 0,
					frontArm: 4,
					backArm: 4,
					backArmLift: 2
				},
				kickAxe_smear: {
					bob: 0,
					frontLeg: -6,
					backLeg: 4,
					frontLegLift: 5,
					backLegLift: 0,
					frontArm: 3,
					backArm: 4,
					backArmLift: 1
				},
				kickAxe_contact: {
					bob: 1,
					frontLeg: -8,
					backLeg: 4,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3
				},
				kickAxe_retract: {
					bob: 1,
					frontLeg: -5,
					backLeg: 3,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 2,
					backArm: 2
				},
				kickAxe_plant: {
					bob: 2,
					frontLeg: -3,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 1,
					backArm: 1
				},
				kickAxe_settle: {
					bob: 1,
					frontLeg: -2,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				jump_crouch: {
					bob: 3,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -2,
					backArm: -2
				},
				jump_tuck: {
					bob: -1,
					frontLeg: 2,
					backLeg: -1,
					frontLegLift: 4,
					backLegLift: 4,
					frontArm: 1,
					backArm: 1,
					frontArmLift: 1
				},
				jump_land: {
					bob: 2,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -1,
					backArm: -1
				},
				duck: {
					bob: 5,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -1,
					backArm: -1
				},
				hit: {
					bob: 1,
					frontLeg: -2,
					backLeg: 3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 2,
					backArmLift: 2
				},
				flinch_a: {
					bob: 1,
					frontLeg: -2,
					backLeg: 3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 2,
					backArmLift: 1
				},
				flinch_b: {
					bob: 0,
					frontLeg: -1,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 2,
					backArm: 2,
					frontArmLift: 1
				},
				guard_jolt: {
					bob: 1,
					frontLeg: 1,
					backLeg: -3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -1,
					backArm: -1,
					frontArmLift: 1
				},
				knock_skid: {
					bob: 1,
					frontLeg: -4,
					backLeg: 5,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 4,
					backArm: 4,
					frontArmLift: 1
				},
				pivot: {
					bob: 1,
					frontLeg: 0,
					backLeg: 0,
					frontLegLift: 1,
					backLegLift: 1,
					frontArm: 1,
					backArm: -1
				},
				hitLow: {
					bob: 4,
					frontLeg: 1,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -2,
					backArm: -2,
					frontArmLift: -3,
					backArmLift: -2
				},
				flinch_gut_a: {
					bob: 4,
					frontLeg: 1,
					backLeg: 3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -1,
					backArm: -1,
					frontArmLift: -3,
					backArmLift: -2
				},
				flinch_gut_b: {
					bob: 3,
					frontLeg: 1,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -1,
					backArm: -1,
					frontArmLift: -2,
					backArmLift: -1
				},
				crumple: {
					bob: 4,
					frontLeg: -1,
					backLeg: 2,
					frontLegLift: 0,
					backLegLift: 1,
					frontArm: 2,
					backArm: 3
				},
				kneel: {
					bob: 7,
					frontLeg: 0,
					backLeg: 1,
					frontLegLift: 0,
					backLegLift: 3,
					frontArm: 1,
					backArm: 2
				},
				slump: {
					bob: 9,
					frontLeg: 0,
					backLeg: 1,
					frontLegLift: 0,
					backLegLift: 4,
					frontArm: 0,
					backArm: 1
				},
				collapse: {
					bob: 9,
					frontLeg: 1,
					backLeg: 0,
					frontLegLift: 1,
					backLegLift: 4,
					frontArm: 0,
					backArm: 1
				},
				death_bounce: {
					bob: 8,
					frontLeg: 2,
					backLeg: -1,
					frontLegLift: 2,
					backLegLift: 2,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 1
				},
				victory_a: {
					bob: -1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: -1,
					frontArmLift: 6,
					backArmLift: 5
				},
				victory_b: {
					bob: 0,
					frontLeg: 3,
					backLeg: -3,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 1,
					backArm: -2,
					frontArmLift: 7,
					backArmLift: 4
				},
				victory_c: {
					bob: -1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: -1,
					backArm: 0,
					frontArmLift: 8,
					backArmLift: 3
				},
				koSit_stagger: {
					bob: 2,
					frontLeg: 1,
					backLeg: 3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 1,
					backArmLift: 1
				},
				koSit_sag: {
					bob: 5,
					frontLeg: 2,
					backLeg: 2,
					frontLegLift: 1,
					backLegLift: 1,
					frontArm: 2,
					backArm: 2
				},
				koSit_sit: {
					bob: 9,
					frontLeg: 4,
					backLeg: 3,
					frontLegLift: 2,
					backLegLift: 2,
					frontArm: 1,
					backArm: 1
				},
				deathBack_rock: {
					bob: 0,
					frontLeg: -2,
					backLeg: 3,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 3,
					backArm: 3,
					frontArmLift: 3,
					backArmLift: 3
				},
				deathBack_lean: {
					bob: -1,
					frontLeg: -3,
					backLeg: 4,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 4,
					backArm: 4,
					frontArmLift: 5,
					backArmLift: 5
				},
				deathBack_air: {
					bob: -2,
					frontLeg: -1,
					backLeg: 2,
					frontLegLift: 3,
					backLegLift: 3,
					frontArm: 5,
					backArm: 5,
					frontArmLift: 6,
					backArmLift: 6
				},
				deathBack_bounce: {
					bob: 4,
					frontLeg: 3,
					backLeg: -1,
					frontLegLift: 2,
					backLegLift: 2,
					frontArm: 4,
					backArm: 4,
					frontArmLift: 4,
					backArmLift: 4
				},
				victoryAlt_a: {
					bob: -1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 1,
					backArm: -1,
					frontArmLift: 8,
					backArmLift: 8
				},
				victoryAlt_b: {
					bob: 1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 2,
					backArm: -2,
					frontArmLift: 9,
					backArmLift: 7
				},
				victoryAlt_c: {
					bob: -1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 1,
					backLegLift: 0,
					frontArm: 1,
					backArm: -1,
					frontArmLift: 8,
					backArmLift: 9
				},
				medkit_reach: {
					bob: 1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 2,
					backArm: -1,
					frontArmLift: -2
				},
				medkit_inject: {
					bob: 1,
					frontLeg: 2,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: -3,
					backArm: 1,
					frontArmLift: 1,
					backArmLift: 1
				},
				medkit_settle: {
					bob: 0,
					frontLeg: 1,
					backLeg: -1,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 0,
					backArm: 0
				},
				yield_a: {
					bob: 0,
					frontLeg: 1,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 2,
					backArm: -2,
					frontArmLift: 6,
					backArmLift: 6
				},
				yield_b: {
					bob: 1,
					frontLeg: 1,
					backLeg: -2,
					frontLegLift: 0,
					backLegLift: 0,
					frontArm: 3,
					backArm: -1,
					frontArmLift: 7,
					backArmLift: 5
				}
			};
		}
		constructor(_seed) {}
		/** The walk cycle's four key poses (contact, passing, contact, passing). */
		static get walkKeys() {
			return AvatarWalkerGenerator.WALK_POSES.map((p) => ({ ...p }));
		}
		/**
		* The smooth stride: STRIDE_FRAMES side views facing right (the walk keys and the frames between them), a foot
		* down on frames 0 and STRIDE_FRAMES / 2. generateFrames().walk stays the four keys.
		*/
		generateStride(a, damage = 0) {
			a = walkerFit(a);
			avatarStats.bodies++;
			const t0 = started();
			const made = this.makeStride(a, damage);
			spent(t0, "makeMs");
			return made;
		}
		makeStride(a, damage = 0) {
			const colors = this.resolveColors(a);
			return smoothWalkPoses(AvatarWalkerGenerator.WALK_POSES).map((p) => this.renderPose(p, a, colors, damage));
		}
		generateFrames(a, damage = 0) {
			a = walkerFit(a);
			avatarStats.bodies++;
			const t0 = started();
			const made = this.makeFrames(a, damage);
			spent(t0, "makeMs");
			return made;
		}
		makeFrames(a, damage = 0) {
			const colors = this.resolveColors(a);
			const G = AvatarWalkerGenerator;
			const r = (p) => this.renderPose(p, a, colors, damage);
			return {
				idle: r(G.IDLE_POSE),
				walk: G.WALK_POSES.map((p) => r(p)),
				idleBreathe: [r(G.IDLE_BREATHE_POSE), r(G.IDLE_SHIFT_POSE)],
				idleFront: this.renderFront(a, colors, damage),
				idleBack: this.renderBack(a, colors, damage),
				settle: r(G.STOP_SETTLE_POSE),
				turnPivot: r(G.TURN_PIVOT_POSE),
				climb: [r(G.CLIMB_A_POSE), r(G.CLIMB_B_POSE)],
				sit: this.renderAmbientSeat(a, colors, "sit", damage),
				sitBar: this.renderAmbientSeat(a, colors, "sitBar", damage),
				lean: r(G.LEAN_POSE),
				sip: [r(G.SIP_A_POSE), r(G.SIP_B_POSE)],
				chat: [r(G.CHAT_A_POSE), r(G.CHAT_B_POSE)],
				dig: [r(G.DIG_A_POSE), r(G.DIG_B_POSE)],
				search: [r(G.SEARCH_A_POSE), r(G.SEARCH_B_POSE)],
				work: [
					r(G.WORK_A_POSE),
					r(G.WORK_B_POSE),
					r(G.WORK_C_POSE)
				],
				console: [r(G.CONSOLE_A_POSE), r(G.CONSOLE_B_POSE)],
				inspect: [r(G.INSPECT_A_POSE), r(G.INSPECT_B_POSE)],
				rest: this.renderAmbientSeat(a, colors, "rest", damage),
				board: [r(G.BOARD_A_POSE), r(G.BOARD_B_POSE)],
				door: [r(G.DOOR_A_POSE), r(G.DOOR_B_POSE)],
				limpWalk: G.LIMP_WALK.map((p) => r(p)),
				wipe: [r(G.WIPE_A_POSE), r(G.WIPE_B_POSE)],
				tinker: [r(G.TINKER_A_POSE), r(G.TINKER_B_POSE)],
				sleep: this.renderSleeping(a, colors, damage),
				cheer: [r(G.CHEER_A_POSE), r(G.CHEER_B_POSE)]
			};
		}
		/** brawl pose frames (guard/jab/stagger). Additive — the
		*  walk/idle tables above are untouched. "Down" is a draw-time rotation. */
		generateCombatFrames(a) {
			a = walkerFit(a);
			avatarStats.bodies++;
			const t0 = started();
			const made = this.makeCombatFrames(a);
			spent(t0, "makeMs");
			return made;
		}
		makeCombatFrames(a) {
			const colors = this.resolveColors(a);
			const P = AvatarWalkerGenerator.COMBAT_POSES;
			return {
				guard: this.renderPose(P.guard, a, colors),
				jab: this.renderPose(P.jab, a, colors),
				stagger: this.renderPose(P.stagger, a, colors)
			};
		}
		/** the full real-time move set (punch/kick/jump/duck/hit/KO/
		*  death/victory). Additive — the walk/idle/combat tables are untouched.
		*  ANIMATION FOLLOWUP: `damage` (0–3) bakes progressive blood/bruises/tears
		*  into every frame (like a ship's damageLevel), driven from HP by the host. */
		generateMoveFrames(a, damage = 0) {
			a = walkerFit(a);
			avatarStats.bodies++;
			const t0 = started();
			const made = this.makeMoveFrames(a, damage);
			spent(t0, "makeMs");
			return made;
		}
		makeMoveFrames(a, damage = 0) {
			const colors = this.resolveColors(a);
			const P = AvatarWalkerGenerator.MOVE_POSES;
			const pose = (p) => this.renderPose(p, a, colors, damage);
			return {
				guard: this.renderPose(AvatarWalkerGenerator.COMBAT_POSES.guard, a, colors, damage),
				punch: [
					pose(P.punch_chamber),
					pose(P.punch_coil),
					pose(P.punch_smear),
					pose(P.punch_contact),
					pose(P.punch_retract),
					pose(P.punch_settle)
				],
				kick: [
					pose(P.kick_chamber),
					pose(P.kick_lift),
					pose(P.kick_coil),
					pose(P.kick_smear),
					pose(P.kick_contact),
					pose(P.kick_retract),
					pose(P.kick_plant),
					pose(P.kick_settle)
				],
				punchStraight: [
					pose(P.punchStraight_chamber),
					pose(P.punchStraight_coil),
					pose(P.punchStraight_smear),
					pose(P.punchStraight_contact),
					pose(P.punchStraight_retract),
					pose(P.punchStraight_settle)
				],
				punchUpper: [
					pose(P.punchUpper_chamber),
					pose(P.punchUpper_coil),
					pose(P.punchUpper_smear),
					pose(P.punchUpper_contact),
					pose(P.punchUpper_follow),
					pose(P.punchUpper_settle)
				],
				kickSweep: [
					pose(P.kickSweep_chamber),
					pose(P.kickSweep_lift),
					pose(P.kickSweep_coil),
					pose(P.kickSweep_smear),
					pose(P.kickSweep_contact),
					pose(P.kickSweep_retract),
					pose(P.kickSweep_plant),
					pose(P.kickSweep_settle)
				],
				kickRound: [
					pose(P.kickRound_chamber),
					pose(P.kickRound_lift),
					pose(P.kickRound_coil),
					pose(P.kickRound_smear),
					pose(P.kickRound_contact),
					pose(P.kickRound_retract),
					pose(P.kickRound_plant),
					pose(P.kickRound_settle)
				],
				kickKnee: [
					pose(P.kickKnee_chamber),
					pose(P.kickKnee_lift),
					pose(P.kickKnee_coil),
					pose(P.kickKnee_smear),
					pose(P.kickKnee_contact),
					pose(P.kickKnee_retract),
					pose(P.kickKnee_plant),
					pose(P.kickKnee_settle)
				],
				kickAxe: [
					pose(P.kickAxe_chamber),
					pose(P.kickAxe_lift),
					pose(P.kickAxe_coil),
					pose(P.kickAxe_smear),
					pose(P.kickAxe_contact),
					pose(P.kickAxe_retract),
					pose(P.kickAxe_plant),
					pose(P.kickAxe_settle)
				],
				jump: [
					pose(P.jump_crouch),
					pose(P.jump_tuck),
					pose(P.jump_land)
				],
				duck: pose(P.duck),
				hit: pose(P.hit),
				flinch: [pose(P.flinch_a), pose(P.flinch_b)],
				guardJolt: pose(P.guard_jolt),
				knockSkid: pose(P.knock_skid),
				pivot: pose(P.pivot),
				hitLow: [
					pose(P.hitLow),
					pose(P.flinch_gut_a),
					pose(P.flinch_gut_b)
				],
				ko: [
					pose(P.crumple),
					pose(P.kneel),
					pose(P.slump),
					this.renderProne(a, colors, "ko", "settle", damage)
				],
				death: [
					pose(P.crumple),
					pose(P.kneel),
					pose(P.collapse),
					pose(P.death_bounce),
					this.renderProne(a, colors, "death", "land", damage),
					this.renderProne(a, colors, "death", "settle", damage)
				],
				victory: [
					pose(P.victory_a),
					pose(P.victory_b),
					pose(P.victory_c)
				],
				koSit: [
					pose(P.koSit_stagger),
					pose(P.koSit_sag),
					pose(P.koSit_sit),
					this.renderSeated(a, colors, damage)
				],
				deathBack: [
					pose(P.deathBack_rock),
					pose(P.deathBack_lean),
					pose(P.deathBack_air),
					pose(P.deathBack_bounce),
					this.renderProne(a, colors, "death", "land", damage, "back"),
					this.renderProne(a, colors, "death", "settle", damage, "back")
				],
				victoryAlt: [
					pose(P.victoryAlt_a),
					pose(P.victoryAlt_b),
					pose(P.victoryAlt_c)
				],
				medkit: [
					pose(P.medkit_reach),
					pose(P.medkit_inject),
					pose(P.medkit_settle)
				],
				yieldPose: [pose(P.yield_a), pose(P.yield_b)]
			};
		}
		/**
		* Idle turnaround sheets: side (production idle) + front / back / top.
		* Same identity, garment family, gender build, and face-damage vocabulary.
		* Front/back/top are idle-only; gameplay hosts keep using side frames.
		*/
		generateOrthoFrames(a, damage = 0) {
			a = walkerFit(a);
			avatarStats.bodies++;
			const t0 = started();
			const made = this.makeOrthoFrames(a, damage);
			spent(t0, "makeMs");
			return made;
		}
		makeOrthoFrames(a, damage = 0) {
			const colors = this.resolveColors(a);
			return {
				side: this.renderPose(AvatarWalkerGenerator.IDLE_POSE, a, colors, damage),
				front: this.renderFront(a, colors, damage),
				back: this.renderBack(a, colors, damage),
				top: this.renderTop(a, colors, damage)
			};
		}
		/** Single idle canvas for one orthographic view. */
		generateOrthoView(a, view, damage = 0) {
			a = walkerFit(a);
			const colors = this.resolveColors(a);
			switch (view) {
				case "front": return this.renderFront(a, colors, damage);
				case "back": return this.renderBack(a, colors, damage);
				case "top": return this.renderTop(a, colors, damage);
				default: return this.renderPose(AvatarWalkerGenerator.IDLE_POSE, a, colors, damage);
			}
		}
		/** A collapsed body on the ground line (KO/death final frame). 
		*  1: garment-detailed (family treatment + colorway trim + hair), stage-varied
		*  (a death `land` throws the arm high, then `settle`s it). Palette-true,
		*  non-empty, in-frame and deterministic (AN1). */
		renderProne(a, colors, variant, stage = "settle", damage = 0, dir = "forward") {
			const W = AvatarWalkerGenerator.FRAME_W;
			const H = AvatarWalkerGenerator.FRAME_H;
			const canvas = document.createElement("canvas");
			canvas.width = W;
			canvas.height = H;
			const ctx = canvas.getContext("2d");
			ctx.imageSmoothingEnabled = false;
			const { skin, hair } = colors;
			const labcoat = a.clothing === "labcoat";
			const cloth = labcoat ? synthClothing("#d8d8d0") : colors.cloth;
			const family = GARMENT_FAMILY[a.clothing] ?? "slim";
			const suited = family === "suit";
			const legColor = suited ? cloth.primary : PANTS$1;
			const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
			const gy = 26;
			const back = dir === "back";
			const bare = a.clothing === "tank";
			const legSpread = variant === "death" ? back ? 2 : 1 : 0;
			this.fill(ctx, 15, 25, 6, 2, legColor);
			this.fill(ctx, 15, 27, 6 + legSpread, 1, legOutline);
			this.fill(ctx, 19, 24 - legSpread, 2, 2, BOOT);
			if (back) this.fill(ctx, 17, 27, 2, 2, darkenColor(BOOT, .1));
			const torsoTop = gy - (family === "bulk" ? 4 : 3);
			const torsoH = family === "bulk" ? 5 : 4;
			this.rectOutlined(ctx, 7, torsoTop, 9, torsoH, cloth.primary, cloth.outline);
			this.fill(ctx, 8, torsoTop + 1, 7, 1, cloth.secondary);
			switch (family) {
				case "bulk":
					this.fill(ctx, 8, torsoTop + 2, 7, 1, darkenColor(cloth.primary, .22));
					break;
				case "layered":
					this.fill(ctx, 8, torsoTop, 1, torsoH, cloth.accent);
					break;
				case "drape":
					this.fill(ctx, 7, gy, 9, 1, darkenColor(cloth.primary, .25));
					break;
				case "suit":
					this.suitMark(ctx, a.clothing, cloth, 11, torsoTop + 1, torsoH - 1);
					break;
				default: this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 2, cloth.accent);
			}
			this.stampCreed(ctx, a, 11, torsoTop + 1);
			if (labcoat) this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 1, "#3a3a42");
			const armColor = bare ? skin.base : cloth.secondary;
			const armOutline = bare ? skin.outline : cloth.outline;
			if (back) {
				this.limb(ctx, 10, 24, 11, 18, 2, armColor, armOutline);
				this.fill(ctx, 10, 17, 2, 2, skin.base);
				this.limb(ctx, 9, 24, 6, 20, 2, darkenColor(armColor, .2), armOutline);
				this.fill(ctx, 5, 19, 2, 2, skin.base);
			} else {
				const armTop = variant === "death" && stage === "land" ? 18 : variant === "death" ? 21 : 23;
				this.limb(ctx, 10, 24, 13, armTop, 2, armColor, armOutline);
				this.fill(ctx, 13, armTop, 2, 2, skin.base);
			}
			this.rectOutlined(ctx, 3, 22, 5, 5, skin.base, skin.outline);
			this.compactCrown(ctx, a, hair, cloth, 3, 22, 5);
			if (back) {
				this.fill(ctx, 4, 21, 3, 1, skin.shadow);
				this.fill(ctx, 5, 23, 1, 1, skin.deep);
				this.fill(ctx, 5, 25, 2, 1, skin.deep);
			} else this.fill(ctx, 4, 24, variant === "death" ? 3 : 1, 1, skin.deep);
			const D = FACE_DAMAGE;
			if (hasFaceMark(damage, "cheekCut") || variant === "death") {
				this.fill(ctx, 5, 25, 1, 1, D.BLOOD2);
				this.fill(ctx, 6, 25, 1, 1, D.BLOOD);
			}
			if (hasFaceMark(damage, "socketBruise") || variant === "death") {
				this.fill(ctx, 5, 23, 1, 1, D.BRUISE);
				this.fill(ctx, 6, 24, 1, 1, D.BRUISE2);
				this.fill(ctx, 9, 24, 1, 1, D.BLOOD2);
				this.fill(ctx, 9, 25, 2, 1, D.BLOOD);
			}
			if (hasFaceMark(damage, "blackEye") || variant === "death") {
				this.fill(ctx, 5, 23, 1, 1, D.BRUISE);
				this.fill(ctx, 6, 24, 1, 1, D.BLACKEYE);
				this.fill(ctx, 11, 24, 1, 2, D.TORN);
				this.fill(ctx, 12, 24, 1, 2, skin.base);
				this.fill(ctx, 12, 25, 1, 1, D.BLOOD);
			}
			return canvas;
		}
		/** the koSit final frame — a slumped SEATED body (butt on
		*  the ground, legs forward, torso upright-but-sagging, head lolling), distinct
		*  from the flat prone. Same garment/hair/damage treatment as renderProne. */
		renderSeated(a, colors, damage = 0) {
			return this.renderAmbientSeat(a, colors, "koSit", damage);
		}
		/**
		* Dedicated seated painters for ambient life + bunk wake + KO slump.
		*
		* Standing-limb poses only bob the torso while hips stay at HIP_Y, so a high
		* bob paints the garment block over the legs (the "missing legs until idle"
		* flash on bunk spawn / cryo eject / patron seats). Here hips drop, thighs
		* run FORWARD, and boots stay on the ground line so legs always read.
		*/
		renderAmbientSeat(a, colors, kind, damage = 0) {
			const W = AvatarWalkerGenerator.FRAME_W;
			const H = AvatarWalkerGenerator.FRAME_H;
			const canvas = document.createElement("canvas");
			canvas.width = W;
			canvas.height = H;
			const ctx = canvas.getContext("2d");
			ctx.imageSmoothingEnabled = false;
			const { skin, hair } = colors;
			const labcoat = a.clothing === "labcoat";
			const cloth = labcoat ? synthClothing("#d8d8d0") : colors.cloth;
			const family = GARMENT_FAMILY[a.clothing] ?? "slim";
			const suited = family === "suit";
			const legColor = suited ? cloth.primary : PANTS$1;
			const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
			const bare = a.clothing === "tank";
			const gy = 27;
			const hipX = kind === "sitBar" ? 10 : 9;
			const hipY = kind === "sitBar" ? 20 : kind === "sit" ? 21 : kind === "rest" ? 22 : 22;
			const torsoTop = kind === "sit" ? 10 : kind === "sitBar" ? 9 : kind === "rest" ? 12 : 13;
			const headTop = kind === "sit" || kind === "sitBar" ? 4 : kind === "rest" ? 6 : 7;
			const kneeX = kind === "sitBar" ? 15 : 16;
			const kneeY = kind === "sitBar" ? 23 : 23;
			const footX = kind === "sitBar" ? 15 : 17;
			const backKneeX = kind === "sitBar" ? 13 : 14;
			const backFootX = kind === "sitBar" ? 12 : 13;
			this.limb(ctx, hipX, hipY, backKneeX, kneeY + 1, 3, darkenColor(legColor, .22), legOutline);
			this.limb(ctx, backKneeX, kneeY + 1, backFootX, gy, 3, darkenColor(legColor, .22), legOutline);
			this.fill(ctx, backFootX - 1, 26, 3, 2, darkenColor(BOOT, .1));
			this.limb(ctx, hipX + 1, hipY, kneeX, kneeY, 3, legColor, legOutline);
			this.limb(ctx, kneeX, kneeY, footX, 26, 3, legColor, legOutline);
			this.fill(ctx, footX - 1, 25, 4, 2, BOOT);
			const torsoH = hipY - torsoTop + 1;
			this.rectOutlined(ctx, 8, torsoTop, 6, torsoH, cloth.primary, cloth.outline);
			this.fill(ctx, 9, torsoTop + 1, 4, 1, cloth.secondary);
			this.fill(ctx, 14, torsoTop + 1, 1, Math.min(4, torsoH - 2), cloth.secondary);
			this.fill(ctx, 15, torsoTop + 1, 1, Math.min(4, torsoH - 2), cloth.outline);
			if (family === "suit") this.suitMark(ctx, a.clothing, cloth, 11, torsoTop + 1, torsoH - 1);
			else if (family === "bulk") this.fill(ctx, 9, torsoTop + 3, 4, 1, darkenColor(cloth.primary, .22));
			else this.fill(ctx, 11, torsoTop + 1, 1, Math.max(1, torsoH - 2), cloth.accent);
			this.stampCreed(ctx, a, 11, torsoTop + 1);
			if (labcoat) this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 1, "#3a3a42");
			this.fill(ctx, 8, torsoTop, 1, torsoH, darkenColor(cloth.primary, .34));
			const armColor = bare ? skin.base : cloth.secondary;
			const armOutline = bare ? skin.outline : cloth.outline;
			if (kind === "sitBar") {
				this.limb(ctx, 13, torsoTop + 2, 17, torsoTop + 1, 2, armColor, armOutline);
				this.fill(ctx, 17, torsoTop, 2, 2, skin.base);
				this.limb(ctx, 11, torsoTop + 3, 15, torsoTop + 2, 2, darkenColor(armColor, .2), armOutline);
				this.fill(ctx, 15, torsoTop + 1, 2, 2, skin.base);
			} else if (kind === "koSit") {
				this.limb(ctx, 12, torsoTop + 2, 14, hipY, 2, armColor, armOutline);
				this.fill(ctx, 13, hipY, 2, 2, skin.base);
			} else {
				this.limb(ctx, 13, torsoTop + 2, 15, hipY - 1, 2, armColor, armOutline);
				this.fill(ctx, 14, hipY - 1, 2, 2, skin.base);
				this.limb(ctx, 10, torsoTop + 3, 12, hipY, 2, darkenColor(armColor, .2), armOutline);
			}
			const headH = 6;
			this.rectOutlined(ctx, 9, headTop, 6, headH, skin.base, skin.outline);
			this.fill(ctx, 10, headTop + headH, 3, Math.max(1, torsoTop - (headTop + headH) + 1), skin.shadow);
			this.compactCrown(ctx, a, hair, cloth, 9, headTop, 6);
			if (kind === "koSit") {
				this.fill(ctx, 13, headTop + 4, 1, 1, skin.deep);
				this.fill(ctx, 12, headTop + 5, 2, 1, skin.deep);
			} else if (kind === "rest") {
				this.fill(ctx, 13, headTop + 3, 1, 1, skin.deep);
				this.fill(ctx, 12, headTop + 5, 2, 1, skin.deep);
			} else {
				this.fill(ctx, 13, headTop + 2, 1, 1, skin.deep);
				this.fill(ctx, 14, headTop + 2, 1, 1, "#2a1a0a");
				this.fill(ctx, 13, headTop + 4, 2, 1, skin.deep);
			}
			const D = FACE_DAMAGE;
			if (hasFaceMark(damage, "cheekCut")) {
				this.fill(ctx, 13, headTop + 3, 1, 1, D.BRUISE);
				this.fill(ctx, 14, headTop + 5, 1, 1, D.BLOOD2);
			}
			if (hasFaceMark(damage, "splitLip")) {
				this.fill(ctx, 13, headTop + 5, 2, 1, D.BLOOD2);
				this.fill(ctx, 10, torsoTop + 2, 1, 2, D.BLOOD);
			}
			if (hasFaceMark(damage, "blackEye")) {
				this.fill(ctx, 12, headTop + 3, 1, 1, D.BRUISE);
				this.fill(ctx, 14, headTop + 4, 1, 1, D.BLACKEYE);
				this.fill(ctx, 13, headTop + 5, 1, 1, D.BRUISE2);
				this.fill(ctx, 10, torsoTop + 1, 1, 4, D.TORN);
				this.fill(ctx, 11, torsoTop + 1, 1, 4, skin.base);
				this.fill(ctx, 11, torsoTop + 3, 1, 1, D.BLOOD);
			}
			return canvas;
		}
		/**
		* Peaceful side-lie for cryo / flophouse sleep — reuses prone layout language
		* but with closed eyes and tucked arms (not a death sprawl).
		*/
		renderSleeping(a, colors, damage = 0) {
			const W = AvatarWalkerGenerator.FRAME_W;
			const H = AvatarWalkerGenerator.FRAME_H;
			const canvas = document.createElement("canvas");
			canvas.width = W;
			canvas.height = H;
			const ctx = canvas.getContext("2d");
			ctx.imageSmoothingEnabled = false;
			const { skin, hair } = colors;
			const labcoat = a.clothing === "labcoat";
			const cloth = labcoat ? synthClothing("#d8d8d0") : colors.cloth;
			const family = GARMENT_FAMILY[a.clothing] ?? "slim";
			const suited = family === "suit";
			const legColor = suited ? cloth.primary : PANTS$1;
			const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
			const bare = a.clothing === "tank";
			const gy = 26;
			this.fill(ctx, 15, 25, 6, 2, legColor);
			this.fill(ctx, 15, 27, 6, 1, legOutline);
			this.fill(ctx, 19, 24, 2, 2, BOOT);
			this.fill(ctx, 17, gy, 2, 1, darkenColor(BOOT, .1));
			const torsoTop = gy - (family === "bulk" ? 4 : 3);
			const torsoH = family === "bulk" ? 5 : 4;
			this.rectOutlined(ctx, 7, torsoTop, 9, torsoH, cloth.primary, cloth.outline);
			this.fill(ctx, 8, torsoTop + 1, 7, 1, cloth.secondary);
			switch (family) {
				case "bulk":
					this.fill(ctx, 8, torsoTop + 2, 7, 1, darkenColor(cloth.primary, .22));
					break;
				case "layered":
					this.fill(ctx, 8, torsoTop, 1, torsoH, cloth.accent);
					break;
				case "drape":
					this.fill(ctx, 7, gy, 9, 1, darkenColor(cloth.primary, .25));
					break;
				case "suit":
					this.suitMark(ctx, a.clothing, cloth, 11, torsoTop + 1, torsoH - 1);
					break;
				default: this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 2, cloth.accent);
			}
			this.stampCreed(ctx, a, 11, torsoTop + 1);
			if (labcoat) this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 1, "#3a3a42");
			const armColor = bare ? skin.base : cloth.secondary;
			const armOutline = bare ? skin.outline : cloth.outline;
			this.limb(ctx, 10, 24, 14, 25, 2, armColor, armOutline);
			this.fill(ctx, 14, 25, 2, 2, skin.base);
			this.rectOutlined(ctx, 3, 22, 5, 5, skin.base, skin.outline);
			this.compactCrown(ctx, a, hair, cloth, 3, 22, 5);
			this.fill(ctx, 4, 24, 2, 1, skin.deep);
			this.fill(ctx, 5, 25, 1, 1, skin.deep);
			const D = FACE_DAMAGE;
			if (hasFaceMark(damage, "cheekCut")) {
				this.fill(ctx, 5, 25, 1, 1, D.BLOOD2);
				this.fill(ctx, 6, 25, 1, 1, D.BLOOD);
			}
			if (hasFaceMark(damage, "socketBruise")) {
				this.fill(ctx, 5, 23, 1, 1, D.BRUISE);
				this.fill(ctx, 6, 24, 1, 1, D.BRUISE2);
			}
			if (hasFaceMark(damage, "blackEye")) {
				this.fill(ctx, 5, 23, 1, 1, D.BRUISE);
				this.fill(ctx, 6, 24, 1, 1, D.BLACKEYE);
			}
			return canvas;
		}
		/**
		* Front idle: face the camera. Same 24×28 frame, feet on the ground line.
		* Shared body scaffold with `renderBack` so front↔back reads as one person.
		*/
		renderFront(a, colors, damage = 0) {
			return this.renderOrthoStanding(a, colors, "front", damage);
		}
		/** Back idle: hair/nape, no face — garment spine + same body scaffold as front. */
		renderBack(a, colors, damage = 0) {
			return this.renderOrthoStanding(a, colors, "back", damage);
		}
		/**
		* Standing front/back body. Legs → torso → arms → head, feet on y=27.
		*
		* **Bilateral symmetry:** every horizontal feature is mirrored about the
		* center column `CX = 11` (torso x=8..14). Arms, boots, eyes, and accents
		* use the same offsets L/R so the figure never reads crooked.
		*/
		renderOrthoStanding(a, colors, facing, damage) {
			const W = AvatarWalkerGenerator.FRAME_W;
			const H = AvatarWalkerGenerator.FRAME_H;
			const canvas = document.createElement("canvas");
			canvas.width = W;
			canvas.height = H;
			const ctx = canvas.getContext("2d");
			ctx.imageSmoothingEnabled = false;
			const { skin, hair } = colors;
			const labcoat = a.clothing === "labcoat";
			const cloth = labcoat ? synthClothing("#d8d8d0") : colors.cloth;
			const family = GARMENT_FAMILY[a.clothing] ?? "slim";
			const build = buildOf(a.gender);
			const suited = family === "suit";
			const bareArms = a.clothing === "tank";
			const legColor = suited ? labcoat ? "#d8d8d0" : cloth.primary : PANTS$1;
			const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
			const armColor = bareArms ? skin.base : cloth.secondary;
			const armOutline = bareArms ? skin.outline : cloth.outline;
			const isFront = facing === "front";
			const gy = AvatarWalkerGenerator.FOOT_Y;
			const CX = 11;
			const shoulderExtra = Math.max(0, build.shoulder) + (family === "bulk" ? 1 : 0);
			const shoulderTrim = build.shoulder < 0 ? 1 : 0;
			const hipExtra = Math.max(0, build.hip);
			const torsoHalf = 3;
			const torsoX = 8;
			const torsoW = 7;
			const torsoTop = 12;
			const torsoH = 7;
			const legY0 = 19;
			const bootH = 2;
			const bootY = gy - bootH + 1;
			const legH = bootY - legY0;
			this.rectOutlined(ctx, 8, legY0, 3, legH, legColor, legOutline);
			this.rectOutlined(ctx, 12, legY0, 3, legH, legColor, legOutline);
			this.fill(ctx, 8, bootY, 3, bootH, BOOT);
			this.fill(ctx, 12, bootY, 3, bootH, BOOT);
			if (family === "drape") {
				const hem = a.clothing === "apron" ? lightenColor(cloth.secondary, .2) : cloth.primary;
				this.fill(ctx, 7, legY0, 9, 1, hem);
				this.fill(ctx, 6, 20, 11, 1, darkenColor(hem, .15));
				this.fill(ctx, 6, 21, 11, 1, darkenColor(hem, .28));
			}
			if (a.clothing === "coat") {
				this.fill(ctx, 7, legY0, 9, 1, cloth.primary);
				this.fill(ctx, 7, 20, 9, 1, darkenColor(cloth.primary, .2));
			}
			this.rectOutlined(ctx, torsoX, torsoTop, torsoW, torsoH, cloth.primary, cloth.outline);
			if (shoulderExtra > 0) {
				this.fill(ctx, torsoX - shoulderExtra, torsoTop, shoulderExtra, 3, cloth.primary);
				this.fill(ctx, 15, torsoTop, shoulderExtra, 3, cloth.primary);
				this.fill(ctx, torsoX - shoulderExtra - 1, torsoTop, 1, 3, cloth.outline);
				this.fill(ctx, 15 + shoulderExtra, torsoTop, 1, 3, cloth.outline);
			} else if (shoulderTrim) {
				this.fill(ctx, torsoX, torsoTop, 1, 2, cloth.outline);
				this.fill(ctx, 14, torsoTop, 1, 2, cloth.outline);
			}
			if (hipExtra > 0) {
				const hipRow = 16;
				this.fill(ctx, 7, hipRow, 1, 3, cloth.primary);
				this.fill(ctx, 15, hipRow, 1, 3, cloth.primary);
				this.fill(ctx, 6, hipRow, 1, 3, cloth.outline);
				this.fill(ctx, 16, hipRow, 1, 3, cloth.outline);
			}
			if (isFront) {
				this.fill(ctx, 9, 13, 5, 1, cloth.secondary);
				if (build.chest) {
					this.fill(ctx, 9, 14, 2, 2, cloth.accent);
					this.fill(ctx, 12, 14, 2, 2, cloth.accent);
				}
			} else {
				this.fill(ctx, 10, 13, 3, 5, darkenColor(cloth.primary, .22));
				this.fill(ctx, CX, 13, 1, 5, darkenColor(cloth.primary, .38));
			}
			this.orthoGarmentAccent(ctx, a.clothing, family, cloth, skin, torsoX, torsoTop, torsoW, torsoH, isFront);
			if (isFront) this.stampCreed(ctx, a, CX, 16);
			if (family !== "drape") {
				const beltY = 17;
				this.fill(ctx, 9, beltY, 5, 1, darkenColor(cloth.outline, .05));
				if (isFront) this.fill(ctx, CX, beltY, 1, 1, cloth.accent);
			}
			const armTop = 13;
			const sleeveH = 7;
			const handY = 20;
			const handH = 2;
			const armW = 2;
			const leftArmX = CX - (torsoHalf + shoulderExtra + 2);
			const rightArmX = 22 - leftArmX - 1;
			for (const ax of [leftArmX, rightArmX]) {
				this.fill(ctx, ax, armTop, armW, sleeveH, armColor);
				this.fill(ctx, ax - 1, armTop, 1, sleeveH, armOutline);
				this.fill(ctx, ax + armW, armTop, 1, sleeveH, armOutline);
				this.fill(ctx, ax - 1, 12, 4, 1, armOutline);
			}
			this.fill(ctx, leftArmX, handY, armW, handH, skin.base);
			this.fill(ctx, rightArmX, handY, armW, handH, skin.base);
			this.fill(ctx, leftArmX - 1, handY, 1, handH, skin.outline);
			this.fill(ctx, rightArmX + armW, handY, 1, handH, skin.outline);
			this.fill(ctx, leftArmX - 1, 22, 3, 1, skin.outline);
			this.fill(ctx, rightArmX, 22, 3, 1, skin.outline);
			const headX = 8;
			const headY = 3;
			const headW = 7;
			const headH = 7;
			this.fill(ctx, 10, 10, 3, 2, skin.shadow);
			if (a.clothing === "turtleneck") this.fill(ctx, 10, 10, 3, 2, cloth.primary);
			if (a.clothing === "hoodie" && !isFront) this.fill(ctx, headX, 9, headW, 3, cloth.primary);
			this.headBlock(ctx, headX, headY, headW, headH, skin);
			if (isFront) {
				this.fill(ctx, headX, 5, 1, 4, skin.shadow);
				this.fill(ctx, 14, 5, 1, 4, skin.shadow);
				this.fill(ctx, 10, headY, 3, 1, skin.highlight);
				this.fill(ctx, 10, 6, 1, 1, "#20202a");
				this.fill(ctx, 12, 6, 1, 1, "#20202a");
				this.fill(ctx, 9, 5, 2, 1, skin.deep);
				this.fill(ctx, 12, 5, 2, 1, skin.deep);
				this.fill(ctx, CX, 7, 1, 1, skin.shadow);
				this.fill(ctx, 10, 9, 3, 1, skin.deep);
				this.orthoFacialHair(ctx, a.facialHair, hair, skin, headY, true);
				if (a.headwear !== "hijab") this.orthoHairFront(ctx, a.hairStyle, hair, headX, headY, headW);
				this.orthoHeadwear(ctx, a.headwear, cloth, headX, headY, headW, true);
				this.orthoAccessories(ctx, a.accessories, headY, true);
				if (damage > 0) this.applyOrthoFrontDamage(ctx, damage, headY, torsoTop, skin);
			} else {
				if (a.headwear !== "hijab") this.orthoHairBack(ctx, a.hairStyle, hair, headX, headY, headW, headH);
				this.orthoHeadwear(ctx, a.headwear, cloth, headX, headY, headW, false);
				if (a.hairStyle === "bald" || a.hairStyle === "shaved" || a.hairStyle === "buzz") {
					this.fill(ctx, 7, 6, 1, 2, skin.base);
					this.fill(ctx, 15, 6, 1, 2, skin.base);
				}
				if (damage >= 3) {
					const { BLOOD, TORN } = FACE_DAMAGE;
					this.fill(ctx, 10, 14, 1, 4, TORN);
					this.fill(ctx, CX, 14, 1, 4, skin.base);
					this.fill(ctx, CX, 16, 1, 2, BLOOD);
				}
			}
			return canvas;
		}
		/** Front/back garment centerline accents (≤3px language, family-keyed). */
		orthoGarmentAccent(ctx, garment, family, cloth, skin, tx, ty, tw, th, isFront) {
			const cx = tx + Math.floor(tw / 2);
			if (!isFront) {
				if (family === "bulk") {
					this.fill(ctx, tx, ty + 2, tw, 1, darkenColor(cloth.primary, .22));
					this.fill(ctx, tx, ty + 4, tw, 1, darkenColor(cloth.primary, .22));
				} else if (family === "suit" || family === "layered") this.fill(ctx, cx, ty + 1, 1, th - 2, darkenColor(cloth.primary, .3));
				return;
			}
			const placketH = Math.max(3, th - 2);
			switch (family) {
				case "slim":
					this.fill(ctx, cx, ty, 1, 1, cloth.accent);
					this.fill(ctx, cx, ty + 1, 1, placketH, cloth.accent);
					if (garment === "vneck" || garment === "scoop") {
						this.fill(ctx, cx - 1, ty, 3, 1, skin.base);
						if (garment === "scoop") this.fill(ctx, cx - 1, ty + 1, 3, 1, skin.shadow);
					} else if (garment === "tank") {
						this.fill(ctx, tx + 1, ty, 2, 1, skin.base);
						this.fill(ctx, tx + tw - 3, ty, 2, 1, skin.base);
					}
					break;
				case "layered":
					if (garment === "coat" || garment === "buttonup") {
						this.fill(ctx, cx - 1, ty, 1, 1, cloth.accent);
						this.fill(ctx, cx + 1, ty, 1, 1, cloth.accent);
					} else this.fill(ctx, cx, ty, 1, placketH + 1, cloth.accent);
					break;
				case "suit":
					if (garment === "labcoat") this.fill(ctx, cx, ty + 1, 1, placketH, "#3a3a42");
					else if (garment === "hazmat") this.fill(ctx, tx + 1, ty + 3, tw - 2, 1, cloth.accent);
					else if (garment === "racer") {
						this.fill(ctx, cx - 1, ty + 1, 1, 1, cloth.accent);
						this.fill(ctx, cx, ty + 2, 1, 1, cloth.accent);
						this.fill(ctx, cx + 1, ty + 3, 1, 1, lightenColor(cloth.primary, .15));
					} else if (garment === "vacsuit") this.fill(ctx, cx - 1, ty + 2, 3, 3, cloth.secondary);
					else if (garment === "flightsuit") {
						this.fill(ctx, cx, ty + 1, 1, placketH, darkenColor(cloth.primary, .25));
						this.fill(ctx, tx + 1, ty + 1, 2, 1, cloth.accent);
					} else this.fill(ctx, cx, ty + 1, 1, placketH, darkenColor(cloth.primary, .25));
					break;
				case "bulk":
					this.fill(ctx, tx, ty + 2, tw, 1, darkenColor(cloth.primary, .22));
					this.fill(ctx, tx, ty + 4, tw, 1, darkenColor(cloth.primary, .22));
					if (garment === "armor") {
						this.fill(ctx, tx, ty, 2, 1, lightenColor(cloth.accent, .15));
						this.fill(ctx, tx + tw - 2, ty, 2, 1, lightenColor(cloth.accent, .15));
					}
					break;
				case "drape": if (garment === "apron") this.fill(ctx, cx - 1, ty + 1, 3, placketH, lightenColor(cloth.secondary, .2));
				else this.fill(ctx, cx, ty + 1, 1, placketH + 1, darkenColor(cloth.primary, .3));
			}
		}
		orthoHairFront(ctx, style, hair, hx, hy, hw) {
			const top = hy - 1;
			const CX = 11;
			switch (style) {
				case "bald": return;
				case "shaved":
					this.fill(ctx, hx + 1, hy, hw - 2, 1, hair.shadow);
					return;
				case "buzz":
					this.fill(ctx, hx, hy, hw, 1, hair.shadow);
					return;
				case "mohawk":
					this.fill(ctx, 10, top - 1, 3, 3, hair.base);
					this.fill(ctx, 10, top - 1, 3, 1, hair.highlight);
					return;
				case "long":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx - 1, hy + 2, 1, 5, hair.shadow);
					this.fill(ctx, hx + hw, hy + 2, 1, 5, hair.shadow);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					return;
				case "ponytail":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					return;
				case "slicked":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					return;
				case "spiky":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					this.fill(ctx, CX, top - 1, 1, 1, hair.base);
					this.fill(ctx, 8, top - 1, 1, 1, hair.base);
					this.fill(ctx, 14, top - 1, 1, 1, hair.base);
					return;
				case "curly":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top - 1, hw, 1, hair.highlight);
					this.fill(ctx, hx - 1, top, 1, 1, hair.shadow);
					this.fill(ctx, hx + hw, top, 1, 1, hair.shadow);
					return;
				case "afro":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 4, hair.base);
					this.fill(ctx, hx, top - 1, hw, 1, hair.highlight);
					return;
				case "wavy":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx - 1, hy + 3, 1, 1, hair.shadow);
					this.fill(ctx, hx + hw, hy + 3, 1, 1, hair.base);
					return;
				case "undercut":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					this.fill(ctx, 9, top, 5, 1, hair.highlight);
					return;
				case "medium":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx - 1, hy + 2, 1, 3, hair.shadow);
					this.fill(ctx, hx + hw, hy + 2, 1, 3, hair.shadow);
					return;
				case "bob":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx - 1, hy + 2, 1, 5, hair.shadow);
					this.fill(ctx, hx + hw, hy + 2, 1, 5, hair.shadow);
					return;
				case "bun":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					this.fill(ctx, 9, top - 2, 4, 3, hair.base);
					this.fill(ctx, 10, top - 2, 3, 1, hair.highlight);
					return;
				case "mullet":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					return;
				case "pigtails":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx - 2, hy + 1, 2, 4, hair.shadow);
					this.fill(ctx, hx + hw, hy + 1, 2, 4, hair.shadow);
					return;
				case "pompadour":
					this.fill(ctx, hx, top - 2, hw, 4, hair.base);
					this.fill(ctx, hx + 1, top - 2, hw - 2, 1, hair.highlight);
					return;
				case "coils":
					this.fill(ctx, hx, top - 1, hw, 1, hair.base);
					this.fill(ctx, hx - 1, top, hw + 2, 2, hair.base);
					for (let x = hx + 1; x < hx + hw; x += 2) this.fill(ctx, x, top - 1, 1, 1, hair.highlight);
					for (let x = hx; x < hx + hw; x += 2) this.fill(ctx, x, top + 1, 1, 1, hair.shadow);
					return;
				case "locs":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					for (const x of [hx - 2, hx + hw]) {
						this.fill(ctx, x, hy + 1, 2, 8, hair.base);
						this.fill(ctx, x === hx - 2 ? x + 1 : x, hy + 2, 1, 7, hair.outline);
						this.fill(ctx, x === hx - 2 ? x : x + 1, hy + 4, 1, 1, hair.shadow);
					}
					return;
				case "braids":
					this.fill(ctx, hx - 1, top, hw + 2, 2, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					for (let i = 0; i < 11; i++) {
						this.fill(ctx, hx - 2, hy + 1 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
						this.fill(ctx, hx - 1, hy + 1 + i, 1, 1, i % 2 ? hair.base : hair.shadow);
						this.fill(ctx, hx + hw, hy + 1 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
						this.fill(ctx, hx + hw + 1, hy + 1 + i, 1, 1, i % 2 ? hair.base : hair.shadow);
					}
					return;
				case "cornrows":
					this.fill(ctx, hx, top, hw, 2, hair.base);
					for (let x = hx; x < hx + hw; x += 2) this.fill(ctx, x, top, 1, 2, hair.outline);
					return;
				case "pixie":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx, hy + 2, 4, 1, hair.base);
					this.fill(ctx, hx, hy + 3, 2, 1, hair.shadow);
					return;
				case "long_bangs":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx - 1, hy + 2, 1, 6, hair.shadow);
					this.fill(ctx, hx + hw, hy + 2, 1, 6, hair.shadow);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx, hy + 2, hw, 1, hair.base);
					return;
				case "long_wavy":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					for (let i = 0; i < 7; i++) {
						const out = i % 4 < 2 ? 1 : 0;
						this.fill(ctx, hx - 1 - out, hy + 2 + i, 1, 1, out ? hair.base : hair.shadow);
						this.fill(ctx, hx + hw + out, hy + 2 + i, 1, 1, out ? hair.base : hair.shadow);
					}
					return;
				case "curly_long":
					this.fill(ctx, hx - 2, top - 1, hw + 4, 3, hair.base);
					this.fill(ctx, hx, top - 1, hw, 1, hair.highlight);
					for (let i = 0; i < 7; i++) {
						this.fill(ctx, hx - 2 - i % 2, hy + 1 + i, 2, 1, i % 2 ? hair.base : hair.shadow);
						this.fill(ctx, hx + hw + i % 2, hy + 1 + i, 2, 1, i % 2 ? hair.base : hair.shadow);
					}
					return;
				case "space_buns":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					this.fill(ctx, hx - 1, top - 2, 2, 2, hair.base);
					this.fill(ctx, hx + hw - 1, top - 2, 2, 2, hair.base);
					this.fill(ctx, hx - 1, top - 2, 1, 1, hair.highlight);
					this.fill(ctx, hx + hw - 1, top - 2, 1, 1, hair.highlight);
					return;
				case "side_braid":
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					for (let i = 0; i < 9; i++) this.fill(ctx, hx + hw - (i > 3 ? 1 : 0), hy + 2 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
					return;
				default:
					this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
					this.fill(ctx, hx, top, hw, 1, hair.highlight);
					return;
			}
		}
		orthoHairBack(ctx, style, hair, hx, hy, hw, hh) {
			if (style === "bald") return;
			if (style === "shaved") {
				this.fill(ctx, hx + 1, hy + 1, hw - 2, 1, hair.shadow);
				return;
			}
			if (style === "buzz") {
				this.fill(ctx, hx, hy, hw, hh - 1, hair.shadow);
				return;
			}
			if (style === "mohawk") {
				this.fill(ctx, hx + 2, hy - 1, 3, hh, hair.base);
				this.fill(ctx, hx + 2, hy - 1, 3, 1, hair.highlight);
				return;
			}
			this.fill(ctx, hx - 1, hy - 1, hw + 2, hh + 1, hair.base);
			this.fill(ctx, hx, hy - 1, hw, 1, hair.highlight);
			if (style === "long") {
				this.fill(ctx, hx + 2, hy + hh, 3, 4, hair.shadow);
				this.fill(ctx, hx + 2, hy + hh, 3, 1, hair.base);
			} else if (style === "ponytail") {
				this.fill(ctx, hx + 3, hy + hh, 2, 5, hair.shadow);
				this.fill(ctx, hx + 3, hy + hh + 4, 2, 1, hair.base);
			} else if (style === "medium") this.fill(ctx, hx + 2, hy + hh, 3, 2, hair.shadow);
			else if (style === "bob") this.fill(ctx, hx + 1, hy + hh, 5, 2, hair.shadow);
			else if (style === "mullet") {
				this.fill(ctx, hx + 1, hy + hh, 5, 5, hair.shadow);
				this.fill(ctx, hx + 1, hy + hh, 5, 1, hair.base);
			} else if (style === "pigtails") {
				this.fill(ctx, hx - 1, hy + 2, 2, 5, hair.shadow);
				this.fill(ctx, hx + hw - 1, hy + 2, 2, 5, hair.shadow);
			} else if (style === "bun") {
				this.fill(ctx, hx + 2, hy - 3, 3, 3, hair.base);
				this.fill(ctx, hx + 2, hy - 3, 3, 1, hair.highlight);
			} else if (style === "pompadour") this.fill(ctx, hx, hy - 2, hw, 2, hair.base);
			else if (style === "long_bangs" || style === "long_wavy") {
				this.fill(ctx, hx, hy + hh, hw, 4, hair.shadow);
				this.fill(ctx, hx, hy + hh, hw, 1, hair.base);
				if (style === "long_wavy") {
					this.fill(ctx, hx - 1, hy + hh + 1, 1, 2, hair.base);
					this.fill(ctx, hx + hw, hy + hh + 2, 1, 2, hair.base);
				}
			} else if (style === "locs" || style === "braids") {
				const len = style === "braids" ? 7 : 5;
				this.fill(ctx, hx - 1, hy + hh, hw + 2, len, hair.base);
				for (let x = hx; x < hx + hw + 1; x += 2) this.fill(ctx, x, hy + 1, 1, hh + len - 1, style === "braids" ? hair.shadow : hair.outline);
			} else if (style === "curly_long") {
				for (let i = 0; i < hh + 4; i++) this.fill(ctx, hx - 2 - i % 2, hy + 1 + i, hw + 4 + i % 2 * 2, 1, i % 2 ? hair.base : hair.shadow);
				this.fill(ctx, hx, hy - 1, hw, 1, hair.highlight);
			} else if (style === "cornrows") for (let x = hx; x < hx + hw; x += 2) this.fill(ctx, x, hy, 1, hh, hair.outline);
			else if (style === "coils") for (let i = 0; i < hh; i += 2) for (let x = hx + (i % 4 ? 1 : 0); x < hx + hw; x += 2) this.fill(ctx, x, hy + i, 1, 1, hair.shadow);
			else if (style === "space_buns") {
				this.fill(ctx, hx - 1, hy - 3, 2, 2, hair.base);
				this.fill(ctx, hx + hw - 1, hy - 3, 2, 2, hair.base);
			} else if (style === "side_braid") for (let i = 0; i < 8; i++) this.fill(ctx, hx - 1, hy + 3 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
			if (style === "afro") this.fill(ctx, hx - 1, hy - 2, hw + 2, 3, hair.base);
			else if (style === "curly") {
				this.fill(ctx, hx - 1, hy - 2, hw + 2, 2, hair.base);
				this.fill(ctx, hx - 1, hy, 1, 1, hair.shadow);
				this.fill(ctx, hx + hw, hy, 1, 1, hair.shadow);
			} else if (style === "wavy") {
				this.fill(ctx, hx - 1, hy - 1, 1, 1, hair.shadow);
				this.fill(ctx, hx + hw, hy + 1, 1, 1, hair.base);
			}
		}
		orthoFacialHair(ctx, type, hair, skin, headY, _isFront) {
			const CX = 11;
			switch (type) {
				case "stubble":
					this.fill(ctx, 9, headY + 6, 5, 1, skin.deep);
					return;
				case "goatee":
					this.fill(ctx, 10, headY + 6, 2, 2, hair.base);
					return;
				case "mustache":
					this.fill(ctx, 9, headY + 5, 4, 1, hair.base);
					return;
				case "full_beard":
					this.fill(ctx, 9, headY + 5, 5, 3, hair.base);
					this.fill(ctx, 10, headY + 5, 3, 1, hair.highlight);
					return;
				case "mutton_chops":
					this.fill(ctx, 8, headY + 4, 1, 3, hair.base);
					this.fill(ctx, 14, headY + 4, 1, 3, hair.base);
					return;
				case "soul_patch":
					this.fill(ctx, CX, headY + 7, 1, 1, hair.base);
					return;
				case "van_dyke":
					this.fill(ctx, 9, headY + 5, 4, 1, hair.base);
					this.fill(ctx, CX, headY + 7, 1, 2, hair.base);
					return;
				case "handlebar":
					this.fill(ctx, 8, headY + 5, 6, 1, hair.base);
					this.fill(ctx, 8, headY + 4, 1, 1, hair.base);
					this.fill(ctx, 14, headY + 4, 1, 1, hair.base);
					return;
				case "chinstrap":
					this.fill(ctx, 8, headY + 5, 1, 3, hair.base);
					this.fill(ctx, 14, headY + 5, 1, 3, hair.base);
					this.fill(ctx, 9, headY + 7, 5, 1, hair.base);
					return;
				default: return;
			}
		}
		orthoHeadwear(ctx, type, cloth, hx, hy, hw, isFront) {
			const top = hy - 1;
			switch (type) {
				case "cap":
					this.fill(ctx, hx - 1, top, hw + 2, 2, cloth.primary);
					if (isFront) this.fill(ctx, hx, top + 2, hw, 1, cloth.secondary);
					else this.fill(ctx, hx, top + 1, hw, 1, darkenColor(cloth.primary, .2));
					return;
				case "pilot_cap":
					this.fill(ctx, hx - 1, top, hw + 2, 2, cloth.primary);
					if (isFront) this.fill(ctx, hx, top + 2, hw, 1, cloth.secondary);
					else this.fill(ctx, hx, top + 1, hw, 1, darkenColor(cloth.primary, .2));
					this.fill(ctx, hx + 1, top + 1, hw - 2, 1, cloth.accent);
					return;
				case "bandana":
					this.fill(ctx, hx - 1, hy, hw + 2, 2, cloth.accent);
					return;
				case "beanie":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.secondary);
					return;
				case "headset":
					this.fill(ctx, hx - 1, hy + 2, 1, 3, "#303030");
					this.fill(ctx, hx + hw, hy + 2, 1, 3, "#303030");
					this.fill(ctx, hx, hy + 1, hw, 1, "#303030");
					return;
				case "goggles_up":
					this.fill(ctx, hx, top, hw, 1, "#403020");
					this.fill(ctx, hx + 2, top, 3, 1, "#80c0d0");
					return;
				case "fedora":
					this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, darkenColor(cloth.primary, .2));
					this.fill(ctx, hx, top - 1, hw, 2, cloth.primary);
					this.fill(ctx, hx, hy, hw, 1, darkenColor(cloth.primary, .35));
					return;
				case "tricorn":
					this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, "#2c2018");
					this.fill(ctx, hx, top - 1, hw, 2, "#3a2c20");
					this.fill(ctx, hx, hy + 1, hw, 1, "#c8a040");
					return;
				case "helmet":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 4, "#6a7078");
					this.fill(ctx, hx, top - 1, hw, 1, "#8a9098");
					this.fill(ctx, hx - 1, hy + 2, hw + 2, 1, "#4a5058");
					return;
				case "hardhat":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 3, "#d8c030");
					this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, "#b0a028");
					this.fill(ctx, hx, top - 1, 4, 1, "#f0d848");
					return;
				case "hood":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.primary);
					if (!isFront) this.fill(ctx, hx - 1, hy + 2, hw + 2, 5, cloth.primary);
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, .3));
					return;
				case "beret":
					this.fill(ctx, hx - 1, top, hw, 2, cloth.primary);
					this.fill(ctx, hx - 1, top, hw, 1, lightenColor(cloth.primary, .15));
					this.fill(ctx, hx + 3, hy + 1, 1, 1, cloth.accent);
					return;
				case "cowboy":
					this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, "#8a5c34");
					this.fill(ctx, hx + 1, top - 1, hw - 2, 2, "#a87040");
					this.fill(ctx, hx + 1, hy, hw - 2, 1, "#6c4420");
					return;
				case "visor_hat":
					if (isFront) this.fill(ctx, hx, hy + 2, hw, 1, cloth.primary);
					this.fill(ctx, hx, hy + 1, hw, 1, cloth.secondary);
					return;
				case "turban":
					this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.secondary);
					this.fill(ctx, hx, hy, hw, 1, darkenColor(cloth.secondary, .2));
					this.fill(ctx, hx + 2, top - 1, 2, 1, cloth.accent);
					return;
				case "bowler":
					this.fill(ctx, hx, top, hw, 2, cloth.primary);
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, .28));
					return;
				case "top_hat":
					this.fill(ctx, hx + 1, top - 3, hw - 2, 4, cloth.primary);
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, .3));
					this.fill(ctx, hx + 1, top, hw - 2, 1, cloth.accent);
					return;
				case "ushanka":
					this.fill(ctx, hx - 1, top, hw + 2, 3, cloth.secondary);
					this.fill(ctx, hx - 2, hy + 1, 2, 3, cloth.primary);
					this.fill(ctx, hx + hw, hy + 1, 2, 3, cloth.primary);
					return;
				case "headband":
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, cloth.accent);
					return;
				case "hijab": {
					const fold = darkenColor(cloth.primary, .3);
					if (!isFront) {
						this.fill(ctx, hx - 1, top - 1, hw + 2, 13, cloth.primary);
						this.fill(ctx, hx, top - 1, hw, 1, lightenColor(cloth.primary, .14));
						this.fill(ctx, hx + 2, top + 3, 1, 8, fold);
						this.fill(ctx, hx + hw - 2, top + 5, 1, 6, fold);
						return;
					}
					this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.primary);
					this.fill(ctx, hx, top - 1, hw, 1, lightenColor(cloth.primary, .14));
					this.fill(ctx, hx - 1, hy + 1, 2, 9, cloth.primary);
					this.fill(ctx, hx + hw - 1, hy + 1, 2, 9, cloth.primary);
					this.fill(ctx, hx, hy + 7, hw, 4, cloth.primary);
					this.fill(ctx, hx + 1, hy + 1, hw - 2, 1, fold);
					this.fill(ctx, hx + 1, hy + 7, hw - 2, 1, fold);
					return;
				}
				default: return;
			}
		}
		orthoAccessories(ctx, accessories, headY, isFront) {
			if (!isFront) return;
			const CX = 11;
			for (const acc of accessories) switch (acc) {
				case "glasses":
					this.fill(ctx, 9, headY + 3, 2, 1, "#20242c");
					this.fill(ctx, 12, headY + 3, 2, 1, "#20242c");
					this.fill(ctx, CX, headY + 3, 1, 1, "#20242c");
					this.fill(ctx, 10, headY + 3, 1, 1, "#8ab8c8");
					this.fill(ctx, 12, headY + 3, 1, 1, "#8ab8c8");
					break;
				case "shades":
					this.fill(ctx, 8, headY + 3, 7, 1, "#101018");
					break;
				case "visor":
					this.fill(ctx, 8, headY + 3, 7, 1, "#60c8d8");
					this.fill(ctx, 8, headY + 3, 1, 1, "#2a8898");
					break;
				case "goggles":
					this.fill(ctx, 9, headY + 3, 2, 2, "#3a3a30");
					this.fill(ctx, 12, headY + 3, 2, 2, "#3a3a30");
					this.fill(ctx, 10, headY + 3, 1, 1, "#80c0d0");
					this.fill(ctx, 12, headY + 3, 1, 1, "#80c0d0");
					break;
				case "eyepatch":
				case "eyepatch_right":
					this.fill(ctx, 10, headY + 3, 1, 1, "#0a0a0e");
					this.fill(ctx, 9, headY + 2, 5, 1, "#0a0a0e");
					break;
				case "earring":
					this.fill(ctx, 7, headY + 5, 1, 1, "#e8c860");
					break;
				case "mask":
					this.fill(ctx, 8, headY + 5, 7, 3, "#4a5058");
					this.fill(ctx, 10, headY + 6, 2, 1, "#3a4048");
					break;
				case "monocle":
					this.fill(ctx, 12, headY + 3, 2, 1, "#c8a040");
					this.fill(ctx, 12, headY + 3, 1, 1, "#80b0c8");
					break;
				case "cigar":
					this.fill(ctx, 12, headY + 6, 3, 1, "#8a5830");
					this.fill(ctx, 15, headY + 6, 1, 1, "#d8b048");
					break;
				case "necklace":
					this.fill(ctx, 9, headY + 8, 5, 1, "#d8b050");
					this.fill(ctx, CX, headY + 9, 1, 1, "#c8a040");
					break;
				case "nose_ring": this.fill(ctx, 12, headY + 4, 1, 1, "#c8a040");
			}
		}
		/** Face damage remapped to front-view anchors (two eyes, center mouth). */
		applyOrthoFrontDamage(ctx, level, headY, torsoTop, skin) {
			const { BLOOD, BLOOD2, BRUISE, BRUISE2, BLACKEYE, TORN } = FACE_DAMAGE;
			const mark = (m) => hasFaceMark(level, m);
			const CX = 11;
			const eyeHurt = 10;
			const eyeY = headY + 3;
			if (mark("cheekCut")) {
				this.fill(ctx, 9, eyeY + 2, 1, 1, BLOOD2);
				this.fill(ctx, 9, eyeY + 3, 1, 1, BLOOD);
			}
			if (mark("browBruise")) {
				this.fill(ctx, eyeHurt, eyeY - 1, 1, 1, BRUISE);
				this.fill(ctx, 9, eyeY - 1, 1, 1, BRUISE2);
			}
			if (mark("socketBruise")) {
				this.fill(ctx, 9, eyeY, 1, 1, BRUISE);
				this.fill(ctx, 11, eyeY, 1, 1, BRUISE);
				this.fill(ctx, eyeHurt, eyeY + 1, 1, 1, BRUISE2);
			}
			if (mark("splitLip")) this.fill(ctx, 10, headY + 6, 2, 1, BLOOD2);
			if (mark("foreheadSwell")) this.fill(ctx, 10, headY + 1, 3, 1, BRUISE);
			if (mark("collarStain")) {
				this.fill(ctx, CX, torsoTop + 1, 1, 1, BLOOD2);
				this.fill(ctx, CX, torsoTop + 2, 1, 1, BLOOD);
			}
			if (mark("blackEye")) {
				this.fill(ctx, eyeHurt, eyeY - 1, 1, 1, BRUISE);
				this.fill(ctx, 9, eyeY, 1, 1, BRUISE);
				this.fill(ctx, 11, eyeY, 1, 1, BLACKEYE);
				this.fill(ctx, eyeHurt, eyeY + 1, 1, 1, BLACKEYE);
			}
			if (mark("cheekSmear")) {
				this.fill(ctx, 9, eyeY + 1, 1, 1, BLOOD);
				this.fill(ctx, 9, eyeY + 2, 1, 1, BLOOD2);
			}
			if (mark("chinNick")) this.fill(ctx, CX, headY + 7, 1, 1, BLOOD2);
			if (mark("tornCloth")) {
				this.fill(ctx, 10, torsoTop + 1, 1, 5, TORN);
				this.fill(ctx, CX, torsoTop + 1, 1, 5, skin.base);
				this.fill(ctx, CX, torsoTop + 3, 1, 2, BLOOD);
			}
		}
		/**
		* Top-down idle — camera directly above, looking down (RPG plan view).
		*
		* Must NOT read as front/back: no face, no hanging arms, no tall body.
		* Compact oval body, round hair disc north, arms out to the sides, two boots south.
		* Same CX=11 + palette as front/back.
		*/
		renderTop(a, colors, damage = 0) {
			const W = AvatarWalkerGenerator.FRAME_W;
			const H = AvatarWalkerGenerator.FRAME_H;
			const canvas = document.createElement("canvas");
			canvas.width = W;
			canvas.height = H;
			const ctx = canvas.getContext("2d");
			ctx.imageSmoothingEnabled = false;
			const { skin, hair } = colors;
			const labcoat = a.clothing === "labcoat";
			const cloth = labcoat ? synthClothing("#d8d8d0") : colors.cloth;
			const family = GARMENT_FAMILY[a.clothing] ?? "slim";
			const build = buildOf(a.gender);
			const bareArms = a.clothing === "tank";
			const legColor = family === "suit" ? labcoat ? "#d8d8d0" : cloth.primary : PANTS$1;
			const armColor = bareArms ? skin.base : cloth.secondary;
			const CX = 11;
			const shoulderExtra = Math.max(0, build.shoulder) + (family === "bulk" ? 1 : 0);
			const shoulderTrim = build.shoulder < 0 ? 1 : 0;
			const hipExtra = Math.max(0, build.hip);
			const headCY = 10;
			const torsoY = 13;
			const torsoH = 5;
			const hipY = 18;
			const footY = 21;
			this.fill(ctx, 8, footY, 2, 2, BOOT);
			this.fill(ctx, 13, footY, 2, 2, BOOT);
			this.fill(ctx, 8, 23, 2, 1, darkenColor(BOOT, .2));
			this.fill(ctx, 13, 23, 2, 1, darkenColor(BOOT, .2));
			const hipHalf = 3 + hipExtra;
			this.fill(ctx, CX - hipHalf - 1, hipY, hipHalf * 2 + 3, 3, darkenColor(legColor, .15));
			this.fill(ctx, CX - hipHalf, hipY, hipHalf * 2 + 1, 3, legColor);
			this.fill(ctx, CX, 19, 1, 2, darkenColor(legColor, .3));
			const shHalf = 3 + shoulderExtra - shoulderTrim;
			const torsoW = shHalf * 2 + 1;
			const torsoX = CX - shHalf;
			this.fill(ctx, torsoX - 1, torsoY, torsoW + 2, torsoH, cloth.outline);
			this.fill(ctx, torsoX, 12, torsoW, 7, cloth.outline);
			this.fill(ctx, torsoX, torsoY, torsoW, torsoH, cloth.primary);
			this.fill(ctx, torsoX + 1, torsoY, torsoW - 2, 1, darkenColor(cloth.primary, .15));
			this.fill(ctx, torsoX + 1, 17, torsoW - 2, 1, darkenColor(cloth.primary, .2));
			if (family === "bulk") {
				this.fill(ctx, torsoX + 1, 14, torsoW - 2, 1, darkenColor(cloth.primary, .22));
				this.fill(ctx, torsoX + 1, 16, torsoW - 2, 1, darkenColor(cloth.primary, .22));
			} else {
				const seam = labcoat ? "#3a3a42" : darkenColor(cloth.primary, .3);
				this.fill(ctx, CX, 14, 1, 3, seam);
			}
			if (family === "drape") {
				this.fill(ctx, torsoX - 1, 14, 1, 4, darkenColor(cloth.primary, .2));
				this.fill(ctx, torsoX + torsoW, 14, 1, 4, darkenColor(cloth.primary, .2));
			}
			const armY = 14;
			const armH = 3;
			const armW = 3;
			const leftArmX = torsoX - armW;
			const rightArmX = torsoX + torsoW;
			this.fill(ctx, leftArmX - 1, armY, 4, armH, cloth.outline);
			this.fill(ctx, rightArmX, armY, 4, armH, cloth.outline);
			this.fill(ctx, leftArmX, armY, armW, armH, armColor);
			this.fill(ctx, rightArmX, armY, armW, armH, armColor);
			this.fill(ctx, leftArmX, 15, 1, 1, skin.base);
			this.fill(ctx, rightArmX + armW - 1, 15, 1, 1, skin.base);
			const hairless = a.hairStyle === "bald" || a.hairStyle === "shaved";
			const coversHair = a.headwear === "helmet" || a.headwear === "hardhat" || a.headwear === "hood" || a.headwear === "beanie" || a.headwear === "turban" || a.headwear === "bowler" || a.headwear === "top_hat" || a.headwear === "ushanka" || a.headwear === "hijab";
			this.fill(ctx, 8, 8, 7, 5, skin.outline);
			this.fill(ctx, 9, 7, 5, 7, skin.outline);
			if (coversHair) this.orthoTopHeadwear(ctx, a.headwear, cloth, 9, 7, 5, 7, CX);
			else if (hairless) {
				this.fill(ctx, 9, 8, 5, 5, skin.base);
				this.fill(ctx, 10, 9, 3, 3, skin.shadow);
				this.fill(ctx, CX, 6, 1, 1, skin.shadow);
			} else {
				const hairFill = a.hairStyle === "buzz" ? hair.shadow : hair.base;
				this.fill(ctx, 9, 8, 5, 5, hairFill);
				this.fill(ctx, 10, 7, 3, 1, hair.highlight);
				if (a.hairStyle === "mohawk") {
					this.fill(ctx, 10, 6, 3, 8, hair.base);
					this.fill(ctx, 10, 6, 3, 1, hair.highlight);
				} else if (a.hairStyle === "afro") {
					this.fill(ctx, 8, 8, 7, 5, hairFill);
					this.fill(ctx, 8, 13, 7, 2, hair.shadow);
				} else if (a.hairStyle === "long" || a.hairStyle === "curly" || a.hairStyle === "wavy" || a.hairStyle === "long_bangs" || a.hairStyle === "long_wavy" || a.hairStyle === "curly_long" || a.hairStyle === "locs" || a.hairStyle === "braids") {
					this.fill(ctx, 8, 8, 7, 5, hairFill);
					this.fill(ctx, 9, 13, 5, 2, hair.shadow);
					if (a.hairStyle === "locs" || a.hairStyle === "braids") for (let x = 9; x <= 13; x += 2) this.fill(ctx, x, 9, 1, 6, hair.outline);
				} else if (a.hairStyle === "ponytail") this.fill(ctx, 10, 13, 3, 2, hair.shadow);
				else if (a.hairStyle === "pigtails") {
					this.fill(ctx, 8, 13, 2, 2, hair.shadow);
					this.fill(ctx, 13, 13, 2, 2, hair.shadow);
				} else if (a.hairStyle === "mullet" || a.hairStyle === "bob") this.fill(ctx, 9, 13, 5, 2, hair.shadow);
				else if (a.hairStyle === "bun") this.fill(ctx, 10, 9, 3, 3, hair.highlight);
				else if (a.hairStyle === "space_buns") {
					this.fill(ctx, 8, 9, 2, 2, hair.highlight);
					this.fill(ctx, 13, 9, 2, 2, hair.highlight);
				} else if (a.hairStyle === "side_braid") this.fill(ctx, 13, 12, 1, 3, hair.shadow);
				else if (a.hairStyle === "cornrows") for (let x = 9; x <= 13; x += 2) this.fill(ctx, x, 8, 1, 5, hair.outline);
				else if (a.hairStyle === "coils") for (let x = 9; x <= 13; x += 2) this.fill(ctx, x, headCY, 1, 1, hair.shadow);
				else if (a.hairStyle === "pompadour") {
					this.fill(ctx, 9, 6, 5, 2, hair.base);
					this.fill(ctx, 10, 6, 3, 1, hair.highlight);
				}
				this.fill(ctx, CX, 6, 1, 1, skin.shadow);
			}
			if (!coversHair && a.headwear && a.headwear !== "none") this.orthoTopHeadwear(ctx, a.headwear, cloth, 9, 7, 5, 7, CX);
			if (a.accessories.includes("shades") || a.accessories.includes("glasses") || a.accessories.includes("visor") || a.accessories.includes("goggles") || a.accessories.includes("monocle")) this.fill(ctx, 9, 8, 5, 1, a.accessories.includes("monocle") ? "#c8a040" : "#101018");
			if (a.accessories.includes("necklace")) this.fill(ctx, 10, 13, 3, 1, "#d8b050");
			if (damage >= 2) this.fill(ctx, 10, 15, 1, 1, FACE_DAMAGE.BLOOD2);
			if (damage >= 3) this.fill(ctx, 10, 16, 1, 2, FACE_DAMAGE.TORN);
			return canvas;
		}
		/** Top-view headwear — plan shapes over the head disc (north = facing). */
		orthoTopHeadwear(ctx, type, cloth, hx, hy, hw, hh, CX) {
			switch (type) {
				case "helmet":
					this.fill(ctx, hx - 1, hy, hw + 2, hh, "#6a7078");
					this.fill(ctx, hx, hy, hw, 1, "#8a9098");
					this.fill(ctx, CX - 1, hy, 3, 1, "#4a5058");
					return;
				case "hardhat":
					this.fill(ctx, hx - 1, hy, hw + 2, hh - 1, "#d8c030");
					this.fill(ctx, hx - 2, hy + 2, hw + 4, 2, "#b0a028");
					this.fill(ctx, hx, hy, 3, 1, "#f0d848");
					return;
				case "cap":
				case "pilot_cap":
					this.fill(ctx, hx - 1, hy + 1, hw + 2, hh - 1, cloth.primary);
					this.fill(ctx, hx, hy - 1, hw, 2, cloth.secondary);
					return;
				case "hijab":
					this.fill(ctx, hx - 1, hy, hw + 2, hh + 1, cloth.primary);
					this.fill(ctx, hx, hy, hw, 1, lightenColor(cloth.primary, .12));
					this.fill(ctx, CX - 1, hy + 1, 3, 1, darkenColor(cloth.primary, .3));
					return;
				case "beanie":
				case "hood":
					this.fill(ctx, hx - 1, hy, hw + 2, hh, cloth.primary);
					this.fill(ctx, hx, hy, hw, 1, lightenColor(cloth.primary, .12));
					return;
				case "fedora":
				case "cowboy":
				case "tricorn": {
					const brim = type === "cowboy" ? "#8a5c34" : darkenColor(cloth.primary, .15);
					const crown = type === "cowboy" ? "#a87040" : cloth.primary;
					this.fill(ctx, hx - 2, hy + 1, hw + 4, hh - 1, brim);
					this.fill(ctx, hx, hy, hw, hh - 1, crown);
					return;
				}
				case "bandana":
					this.fill(ctx, hx - 1, hy + 2, hw + 2, 2, cloth.accent);
					return;
				case "turban":
					this.fill(ctx, hx - 1, hy, hw + 2, hh, cloth.secondary);
					this.fill(ctx, CX - 1, hy + 1, 3, 1, cloth.accent);
					return;
				case "beret":
					this.fill(ctx, hx - 1, hy + 1, hw + 1, hh - 1, cloth.primary);
					this.fill(ctx, CX, hy + 1, 1, 1, cloth.accent);
					return;
				case "headset":
					this.fill(ctx, hx - 1, hy + 2, 1, 2, "#303030");
					this.fill(ctx, hx + hw, hy + 2, 1, 2, "#303030");
					this.fill(ctx, hx, hy + 2, hw, 1, "#303030");
					return;
				case "goggles_up":
					this.fill(ctx, hx, hy + 1, hw, 1, "#403020");
					this.fill(ctx, CX - 1, hy + 1, 3, 1, "#80c0d0");
					return;
				case "visor_hat":
					this.fill(ctx, hx, hy + 2, hw, 1, cloth.secondary);
					this.fill(ctx, hx, hy + 1, hw, 1, cloth.primary);
					return;
				case "bowler":
					this.fill(ctx, hx - 1, hy + 1, hw + 2, hh - 1, darkenColor(cloth.primary, .2));
					this.fill(ctx, hx, hy, hw, hh - 1, cloth.primary);
					return;
				case "top_hat":
					this.fill(ctx, hx - 1, hy + 2, hw + 2, hh - 2, darkenColor(cloth.primary, .25));
					this.fill(ctx, hx + 1, hy, hw - 2, hh - 1, cloth.primary);
					return;
				case "ushanka":
					this.fill(ctx, hx - 1, hy, hw + 2, hh, cloth.secondary);
					this.fill(ctx, hx - 1, hy + 2, 2, 2, cloth.primary);
					this.fill(ctx, hx + hw - 1, hy + 2, 2, 2, cloth.primary);
					return;
				case "headband":
					this.fill(ctx, hx, hy + 2, hw, 1, cloth.accent);
					return;
				default: return;
			}
		}
		resolveColors(a) {
			return {
				skin: resolveSkin(a.skinTone),
				hair: resolveHair(a.hairColor),
				cloth: resolveClothing(a.clothingColor)
			};
		}
		renderPose(pose, a, colors, damage = 0) {
			const W = AvatarWalkerGenerator.FRAME_W;
			const H = AvatarWalkerGenerator.FRAME_H;
			const canvas = document.createElement("canvas");
			canvas.width = W;
			canvas.height = H;
			const ctx = canvas.getContext("2d");
			ctx.imageSmoothingEnabled = false;
			const { skin, hair, cloth } = colors;
			const { HIP_X, HIP_Y, FOOT_Y, SHOULDER_Y } = AvatarWalkerGenerator;
			const bob = pose.bob;
			const headY = bob + (pose.headBob ?? 0);
			const family = GARMENT_FAMILY[a.clothing] ?? "slim";
			const build = buildOf(a.gender);
			const suited = family === "suit";
			const labcoat = a.clothing === "labcoat";
			const torsoCloth = labcoat ? synthClothing("#d8d8d0") : cloth;
			const legColor = suited ? labcoat ? "#d8d8d0" : cloth.primary : PANTS$1;
			const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
			const bareArms = a.clothing === "tank";
			const armColor = bareArms ? skin.base : torsoCloth.secondary;
			const backArmColor = bareArms ? skin.shadow : darkenColor(torsoCloth.secondary, .3);
			ctx.save();
			ctx.translate(23, 0);
			ctx.scale(-1, 1);
			this.limb(ctx, HIP_X, HIP_Y, HIP_X + pose.backLeg, FOOT_Y - pose.backLegLift, 3, darkenColor(legColor, .25), legOutline);
			this.foot(ctx, HIP_X + pose.backLeg, FOOT_Y - pose.backLegLift, darkenColor(BOOT, .1));
			const backArmLift = pose.backArmLift ?? 0;
			this.limb(ctx, 9, SHOULDER_Y + bob, 9 + pose.backArm, SHOULDER_Y + 6 + bob - backArmLift, 2, backArmColor, torsoCloth.outline);
			ctx.restore();
			this.torso(ctx, bob, family, a.clothing, torsoCloth, skin, build);
			this.stampCreed(ctx, a, 13, 15 + bob);
			ctx.save();
			ctx.translate(23, 0);
			ctx.scale(-1, 1);
			this.limb(ctx, HIP_X, HIP_Y, HIP_X + pose.frontLeg, FOOT_Y - pose.frontLegLift, 3, legColor, legOutline);
			this.foot(ctx, HIP_X + pose.frontLeg, FOOT_Y - pose.frontLegLift, BOOT);
			if (family === "drape") this.drapeHem(ctx, bob, a.clothing, torsoCloth);
			if (a.clothing === "coat") {
				this.fill(ctx, 8, 20 + bob, 6, 1, torsoCloth.primary);
				this.fill(ctx, 8, 21 + bob, 5, 1, darkenColor(torsoCloth.primary, .2));
			}
			const frontArmLift = pose.frontArmLift ?? 0;
			this.limb(ctx, 13, SHOULDER_Y + 1 + bob, 13 + pose.frontArm, SHOULDER_Y + 7 + bob - frontArmLift, 2, armColor, torsoCloth.outline);
			this.fill(ctx, 13 + pose.frontArm - 1, SHOULDER_Y + 7 + bob - frontArmLift, 2, 2, skin.base);
			ctx.restore();
			this.fill(ctx, 10, 11 + bob, 3, 2, skin.shadow);
			if (a.clothing === "turtleneck") this.fill(ctx, 10, 11 + bob, 3, 2, torsoCloth.primary);
			if (a.clothing === "hoodie") {
				this.fill(ctx, 8, 10 + bob, 2, 2, torsoCloth.primary);
				this.fill(ctx, 8, 12 + bob, 2, 1, darkenColor(torsoCloth.primary, .25));
			}
			this.head(ctx, headY, skin);
			if (a.headwear !== "hijab") this.hair(ctx, headY, a.hairStyle, hair);
			this.face(ctx, headY, skin);
			this.facialHair(ctx, headY, a.facialHair, hair, skin);
			this.headwear(ctx, headY, a.headwear, cloth);
			this.accessories(ctx, headY, a.accessories);
			if (damage > 0) this.applyDamage(ctx, damage, bob, headY, colors.skin);
			return canvas;
		}
		/**
		* Progressive battle damage on face + torso (0–3). Deterministic — no RNG.
		* Implements the shared `faceDamage` vocabulary on right-facing
		* 24×28 geometry — same marks/palette/escalation as PortraitDamage.
		* Hurt eye = the single profile eye. Face marks use `headY`; torso/collar
		* use `bob` (chest-rise decouples them).
		*/
		applyDamage(ctx, level, bob, headY, skin) {
			const { BLOOD, BLOOD2, BRUISE, BRUISE2, BLACKEYE, TORN } = FACE_DAMAGE;
			const mark = (m) => hasFaceMark(level, m);
			const eyeX = 13;
			const eyeY = 6 + headY;
			const browY = 5 + headY;
			const mouthY = 9 + headY;
			const cheekX = 14;
			const cheekY = 8 + headY;
			if (mark("cheekCut")) {
				this.fill(ctx, cheekX, cheekY, 1, 1, BLOOD2);
				this.fill(ctx, cheekX, cheekY + 1, 1, 1, BLOOD);
			}
			if (mark("browBruise")) {
				this.fill(ctx, 12, browY, 1, 1, BRUISE);
				this.fill(ctx, 13, browY, 1, 1, BRUISE2);
			}
			if (mark("socketBruise")) {
				this.fill(ctx, 12, eyeY, 1, 1, BRUISE);
				this.fill(ctx, 14, eyeY, 1, 1, BRUISE);
				this.fill(ctx, eyeX, eyeY + 1, 1, 1, BRUISE2);
				this.fill(ctx, 14, eyeY + 1, 1, 1, BRUISE);
			}
			if (mark("cheekWorsen")) {
				this.fill(ctx, cheekX, cheekY + 2, 1, 1, BLOOD);
				this.fill(ctx, 13, cheekY + 1, 1, 1, BLOOD);
			}
			if (mark("splitLip")) this.fill(ctx, 13, mouthY, 2, 1, BLOOD2);
			if (mark("foreheadSwell")) this.fill(ctx, 12, 4 + headY, 2, 1, BRUISE);
			if (mark("collarStain")) {
				this.fill(ctx, 12, 13 + bob, 1, 1, BLOOD2);
				this.fill(ctx, 12, 14 + bob, 1, 1, BLOOD);
			}
			if (mark("blackEye")) {
				this.fill(ctx, eyeX, eyeY - 1, 1, 1, BRUISE);
				this.fill(ctx, 12, eyeY, 1, 1, BRUISE);
				this.fill(ctx, 14, eyeY, 1, 1, BLACKEYE);
				this.fill(ctx, eyeX, eyeY + 1, 1, 1, BLACKEYE);
				this.fill(ctx, 14, eyeY + 1, 1, 1, BRUISE);
				this.fill(ctx, 12, eyeY + 1, 1, 1, BRUISE2);
			}
			if (mark("cheekSmear")) {
				this.fill(ctx, 14, 7 + headY, 1, 1, BLOOD);
				this.fill(ctx, 15, 8 + headY, 1, 1, BLOOD2);
				this.fill(ctx, 14, 9 + headY, 1, 1, BLOOD);
			}
			if (mark("chinNick")) this.fill(ctx, 13, 10 + headY, 1, 1, BLOOD2);
			if (mark("tornCloth")) {
				const tearX = 11;
				const tearY = 13 + bob;
				this.fill(ctx, 10, tearY, 1, 5, TORN);
				this.fill(ctx, 12, tearY + 1, 1, 4, TORN);
				this.fill(ctx, tearX, tearY, 1, 5, skin.base);
				this.fill(ctx, tearX, tearY + 1, 1, 1, skin.shadow);
				this.fill(ctx, tearX, tearY + 3, 1, 2, BLOOD);
				this.fill(ctx, tearX, tearY + 5, 1, 1, BLOOD2);
				this.fill(ctx, 14, 12 + bob, 1, 1, BLOOD);
				this.fill(ctx, 9, 14 + bob, 1, 2, BLOOD);
				this.fill(ctx, 9, 16 + bob, 1, 1, BLOOD);
			}
		}
		/**
		* Draw the torso in its silhouette family. Mirrored-space geometry: core
		* x8..13, chest bulge x14..15, back (spine) at x8, rows y12..19 (+bob).
		*/
		torso(ctx, bob, family, garment, cloth, skin, build) {
			const wide = family === "bulk" ? 1 : 0;
			const shoulderBack = 8 - wide - Math.max(0, build.shoulder);
			const shoulderTrim = build.shoulder < 0 ? 1 : 0;
			this.rectOutlined(ctx, 8 - wide, 12 + bob, 6 + wide, 8, cloth.primary, cloth.outline);
			if (build.shoulder > 0) {
				this.fill(ctx, shoulderBack, 12 + bob, 1, 3, cloth.primary);
				this.fill(ctx, shoulderBack - 1, 12 + bob, 1, 3, cloth.outline);
			} else if (shoulderTrim) this.fill(ctx, 8 - wide, 12 + bob, 1, 2, cloth.outline);
			if (build.hip > 0) {
				this.fill(ctx, 8 - wide - 1, 17 + bob, 1, 3, cloth.primary);
				this.fill(ctx, 8 - wide - 2, 17 + bob, 1, 3, cloth.outline);
			}
			this.fill(ctx, 14, 13 + bob, 1, 4, cloth.secondary);
			this.fill(ctx, 15, 13 + bob, 1, 4, cloth.outline);
			this.fill(ctx, 14, 12 + bob, 1, 1, cloth.outline);
			this.fill(ctx, 14, 17 + bob, 1, 1, cloth.outline);
			if (build.chest) this.fill(ctx, 14, 13 + bob, 1, 2, cloth.accent);
			this.fill(ctx, 8 - wide, 12 + bob, 2, 8, darkenColor(cloth.primary, .34));
			switch (family) {
				case "slim":
					this.fill(ctx, 12, 12 + bob, 2, 1, cloth.accent);
					this.fill(ctx, 12, 13 + bob, 1, 5, cloth.accent);
					if (garment === "vneck" || garment === "scoop") {
						this.fill(ctx, 12, 12 + bob, 2, 1, skin.base);
						if (garment === "scoop") this.fill(ctx, 12, 13 + bob, 2, 1, skin.shadow);
					} else if (garment === "tank") {
						this.fill(ctx, 9, 12 + bob, 2, 1, skin.base);
						this.fill(ctx, 12, 12 + bob, 1, 1, cloth.primary);
					} else if (garment === "polo") this.fill(ctx, 12, 12 + bob, 2, 1, lightenColor(cloth.accent, .2));
					else if (garment === "turtleneck") this.fill(ctx, 11, 12 + bob, 3, 1, darkenColor(cloth.primary, .2));
					break;
				case "layered":
					this.fill(ctx, 7 - wide - Math.max(0, build.shoulder), 12 + bob, 1, 8, cloth.outline);
					if (garment === "coat" || garment === "buttonup") {
						this.fill(ctx, 12, 12 + bob, 1, 1, cloth.accent);
						this.fill(ctx, 13, 13 + bob, 1, 1, cloth.accent);
					} else this.fill(ctx, 12, 12 + bob, 1, 6, cloth.accent);
					break;
				case "suit":
					this.fill(ctx, 12, 12 + bob, 2, 1, cloth.accent);
					if (garment === "overalls") {
						this.fill(ctx, 9, 12 + bob, 4, 1, lightenColor(cloth.secondary, .25));
						this.fill(ctx, 10, 12 + bob, 1, 2, cloth.outline);
						this.fill(ctx, 12, 12 + bob, 1, 2, cloth.outline);
					} else if (garment === "labcoat") this.fill(ctx, 12, 13 + bob, 1, 5, "#3a3a42");
					else if (garment === "hazmat") {
						this.fill(ctx, 11, 12 + bob, 3, 1, darkenColor(cloth.primary, .22));
						this.fill(ctx, 10, 15 + bob, 4, 1, cloth.accent);
					} else if (garment === "racer") {
						this.fill(ctx, 12, 13 + bob, 1, 1, cloth.accent);
						this.fill(ctx, 13, 14 + bob, 1, 1, cloth.accent);
						this.fill(ctx, 13, 15 + bob, 1, 1, lightenColor(cloth.primary, .15));
					} else if (garment === "vacsuit") {
						this.fill(ctx, 11, 12 + bob, 3, 1, darkenColor(cloth.primary, .22));
						this.fill(ctx, 11, 15 + bob, 3, 3, cloth.secondary);
					} else if (garment === "flightsuit") {
						this.fill(ctx, 12, 13 + bob, 1, 5, darkenColor(cloth.primary, .25));
						this.fill(ctx, 13, 14 + bob, 2, 2, cloth.accent);
					} else this.fill(ctx, 12, 13 + bob, 1, 5, darkenColor(cloth.primary, .25));
					break;
				case "bulk":
					this.fill(ctx, 8 - wide, 14 + bob, 7 + wide, 1, darkenColor(cloth.primary, .22));
					this.fill(ctx, 8 - wide, 16 + bob, 7 + wide, 1, darkenColor(cloth.primary, .22));
					if (garment === "armor") {
						this.fill(ctx, 8 - wide, 12 + bob, 2, 1, lightenColor(cloth.accent, .15));
						this.fill(ctx, 8 - wide, 13 + bob, 1, 1, cloth.accent);
					} else {
						this.fill(ctx, 9, 12 + bob, 4, 1, lightenColor(cloth.secondary, .3));
						this.fill(ctx, 10, 14 + bob, 3, 5, darkenColor(cloth.primary, .18));
					}
					break;
				case "drape": if (garment === "apron") {
					this.fill(ctx, 11, 13 + bob, 3, 5, lightenColor(cloth.secondary, .2));
					this.fill(ctx, 12, 12 + bob, 1, 1, cloth.outline);
				} else if (garment === "poncho") {
					this.fill(ctx, 9, 14 + bob, 1, 1, cloth.accent);
					this.fill(ctx, 10, 15 + bob, 1, 1, cloth.accent);
					this.fill(ctx, 11, 16 + bob, 1, 1, cloth.accent);
				} else this.fill(ctx, 11, 13 + bob, 1, 6, darkenColor(cloth.primary, .3));
			}
			if (family !== "drape") {
				this.fill(ctx, 9, 18 + bob, 5, 1, darkenColor(cloth.outline, .05));
				this.fill(ctx, 12, 18 + bob, 2, 1, cloth.accent);
			}
		}
		/** Drape family: flared hem over the upper legs. Mirrored space. */
		drapeHem(ctx, bob, garment, cloth) {
			const hemColor = garment === "apron" ? lightenColor(cloth.secondary, .2) : cloth.primary;
			this.fill(ctx, 8, 19 + bob, 7, 1, hemColor);
			this.fill(ctx, 7, 20 + bob, 8, 1, hemColor);
			this.fill(ctx, 7, 21 + bob, 8, 1, darkenColor(hemColor, .22));
			this.fill(ctx, 6, 21 + bob, 1, 1, cloth.outline);
			this.fill(ctx, 15, 21 + bob, 1, 1, cloth.outline);
		}
		stampCreed(ctx, a, ox, oy) {
			if (!a.factionArchetype) return;
			dressWalkerCreed((x, y, color) => this.fill(ctx, x, y, 1, 1, color), a.factionArchetype, ox, oy);
		}
		fill(ctx, x, y, w, h, color) {
			ctx.fillStyle = color;
			ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
		}
		/** Draw a filled rect with a 1px outline. */
		rectOutlined(ctx, x, y, w, h, fill, outline) {
			this.fill(ctx, x - 1, y - 1, w + 2, h + 2, outline);
			this.fill(ctx, x, y, w, h, fill);
		}
		/** Rasterize a thick line from (x0,y0) to (x1,y1), outlined. */
		limb(ctx, x0, y0, x1, y1, width, color, outline) {
			const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
			const half = width / 2;
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const cx = x0 + (x1 - x0) * t;
				const cy = y0 + (y1 - y0) * t;
				this.fill(ctx, cx - half, cy - half, width + 1, width + 1, outline);
			}
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const cx = x0 + (x1 - x0) * t;
				const cy = y0 + (y1 - y0) * t;
				this.fill(ctx, cx - half + .5, cy - half + .5, width, width, color);
			}
		}
		foot(ctx, x, y, color) {
			this.fill(ctx, x - 1, y, 4, 2, color);
		}
		/**
		* Chunky rounded-rect head (1px crown/chin chamfer). Matches the bust's
		* squared skull so bald/shaved don't read as egg vs brick.
		*/
		headBlock(ctx, x, y, w, h, skin) {
			for (let row = 0; row < h; row++) {
				const inset = row === 0 || row === h - 1 ? 1 : 0;
				this.fill(ctx, x + inset, y + row, w - inset * 2, 1, skin.base);
			}
			this.fill(ctx, x + 1, y - 1, w - 2, 1, skin.outline);
			this.fill(ctx, x + 1, y + h, w - 2, 1, skin.outline);
			this.fill(ctx, x - 1, y + 1, 1, h - 2, skin.outline);
			this.fill(ctx, x + w, y + 1, 1, h - 2, skin.outline);
			this.fill(ctx, x, y, 1, 1, skin.outline);
			this.fill(ctx, x + w - 1, y, 1, 1, skin.outline);
			this.fill(ctx, x, y + h - 1, 1, 1, skin.outline);
			this.fill(ctx, x + w - 1, y + h - 1, 1, 1, skin.outline);
		}
		head(ctx, bob, skin) {
			const x = 8;
			const y = 3 + bob;
			this.headBlock(ctx, x, y, 7, 8, skin);
			this.fill(ctx, x, y + 1, 1, 6, skin.shadow);
			this.fill(ctx, 12, y, 2, 2, skin.highlight);
		}
		face(ctx, bob, skin) {
			this.fill(ctx, 15, 7 + bob, 1, 2, skin.shadow);
			this.fill(ctx, 13, 6 + bob, 1, 1, "#20202a");
			this.fill(ctx, 12, 5 + bob, 2, 1, skin.deep);
			this.fill(ctx, 13, 9 + bob, 2, 1, skin.deep);
		}
		/** Suit-family accent shared by idle/ortho and the compact sit/KO/sleep poses. */
		suitMark(ctx, garment, cloth, x, y, h) {
			if (garment === "labcoat") this.fill(ctx, x, y, 1, h, "#3a3a42");
			else if (garment === "flightsuit") {
				this.fill(ctx, x, y, 1, h, darkenColor(cloth.primary, .25));
				this.fill(ctx, x - 2, y + 1, 2, 1, cloth.accent);
			} else if (garment === "hazmat") this.fill(ctx, x - 1, y + Math.max(0, h / 2 | 0), 3, 1, cloth.accent);
			else if (garment === "racer") {
				this.fill(ctx, x - 1, y, 1, 1, cloth.accent);
				this.fill(ctx, x, y + 1, 1, 1, cloth.accent);
				this.fill(ctx, x + 1, y + 2, 1, 1, lightenColor(cloth.primary, .15));
			} else if (garment === "vacsuit") this.fill(ctx, x - 1, y + 1, 3, Math.max(2, h - 2), cloth.secondary);
			else this.fill(ctx, x, y, 1, h, darkenColor(cloth.primary, .25));
		}
		/**
		* Tiny-head hair + hat for prone / sit / sleep. Same identity language as
		* the standing `hair()` / `headwear()` painters, scaled to a 5–6px skull.
		*/
		compactCrown(ctx, a, hair, cloth, hx, hy, hw) {
			const style = a.hairStyle;
			const hat = a.headwear;
			const covers = hat === "helmet" || hat === "hardhat" || hat === "hood" || hat === "beanie" || hat === "turban" || hat === "bowler" || hat === "top_hat" || hat === "ushanka" || hat === "hijab";
			if (style === "shaved") this.fill(ctx, hx + 1, hy, hw - 2, 1, hair.shadow);
			else if (style !== "bald" && !covers) {
				const buzz = style === "buzz";
				this.fill(ctx, hx, hy, hw, 1, buzz ? hair.shadow : hair.base);
				if (!buzz) this.fill(ctx, hx, hy, Math.max(2, hw / 2 | 0), 1, hair.highlight);
				if (style === "mohawk") this.fill(ctx, hx + 1, hy - 1, Math.max(1, hw - 2), 2, hair.base);
				else if (style === "bun") this.fill(ctx, hx + 1, hy - 2, 3, 2, hair.base);
				else if (style === "pompadour") this.fill(ctx, hx + hw - 3, hy - 2, 3, 2, hair.base);
				else if (style === "pigtails") {
					this.fill(ctx, hx - 1, hy + 1, 1, 3, hair.shadow);
					this.fill(ctx, hx + hw, hy + 1, 1, 3, hair.shadow);
				} else if (style === "mullet" || style === "long" || style === "long_bangs" || style === "long_wavy" || style === "curly_long" || style === "locs" || style === "braids" || style === "side_braid") this.fill(ctx, hx, hy + 1, 1, 3, hair.shadow);
				else if (style === "space_buns") {
					this.fill(ctx, hx, hy - 1, 2, 1, hair.base);
					this.fill(ctx, hx + hw - 2, hy - 1, 2, 1, hair.base);
				} else if (style === "cornrows" || style === "coils") for (let x = hx + 1; x < hx + hw; x += 2) this.fill(ctx, x, hy, 1, 1, hair.shadow);
				else if (style === "bob" || style === "medium") this.fill(ctx, hx, hy + 1, 1, 2, hair.shadow);
				else if (style === "spiky") {
					this.fill(ctx, hx + 1, hy - 1, 1, 1, hair.base);
					this.fill(ctx, hx + hw - 2, hy - 1, 1, 1, hair.base);
				}
			}
			switch (hat) {
				case "helmet":
					this.fill(ctx, hx, hy - 1, hw, 2, "#6a7078");
					break;
				case "hardhat":
					this.fill(ctx, hx, hy - 1, hw, 2, "#d8c030");
					break;
				case "beanie":
				case "hood":
				case "turban":
					this.fill(ctx, hx, hy - 1, hw, 2, cloth.secondary);
					break;
				case "bowler":
				case "fedora":
					this.fill(ctx, hx, hy - 1, hw, 2, cloth.primary);
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, .25));
					break;
				case "top_hat":
					this.fill(ctx, hx + 1, hy - 3, Math.max(2, hw - 2), 3, cloth.primary);
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, .3));
					break;
				case "ushanka":
					this.fill(ctx, hx, hy - 1, hw, 2, cloth.secondary);
					this.fill(ctx, hx - 1, hy, 1, 2, cloth.primary);
					this.fill(ctx, hx + hw, hy, 1, 2, cloth.primary);
					break;
				case "headband":
				case "bandana":
					this.fill(ctx, hx, hy + 1, hw, 1, cloth.accent);
					break;
				case "hijab":
					this.fill(ctx, hx - 1, hy - 1, hw + 2, 2, cloth.primary);
					this.fill(ctx, hx - 1, hy + 1, 2, 5, cloth.primary);
					this.fill(ctx, hx + hw, hy + 1, 1, 5, cloth.primary);
					break;
				case "cap":
				case "pilot_cap":
				case "beret":
					this.fill(ctx, hx, hy - 1, hw, 2, cloth.primary);
					break;
				case "cowboy":
				case "tricorn":
					this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, hat === "cowboy" ? "#8a5c34" : "#2c2018");
					this.fill(ctx, hx, hy - 1, hw, 2, hat === "cowboy" ? "#a87040" : "#3a2c20");
			}
		}
		hair(ctx, bob, style, hair) {
			const top = 2 + bob;
			switch (style) {
				case "bald": return;
				case "shaved":
					this.fill(ctx, 9, top + 1, 5, 1, hair.shadow);
					return;
				case "buzz":
					this.fill(ctx, 8, top + 1, 7, 1, hair.shadow);
					return;
				case "mohawk":
					this.fill(ctx, 10, top - 1, 3, 3, hair.base);
					this.fill(ctx, 10, top - 1, 3, 1, hair.highlight);
					return;
				case "long":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top + 2, 2, 9, hair.shadow);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					return;
				case "ponytail":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 7, top + 3, 1, 8, hair.shadow);
					this.fill(ctx, 7, top + 10, 2, 2, hair.base);
					return;
				case "slicked":
					this.fill(ctx, 8, top, 8, 2, hair.base);
					this.fill(ctx, 8, top, 8, 1, hair.highlight);
					return;
				case "spiky":
					this.fill(ctx, 8, top, 7, 2, hair.base);
					this.fill(ctx, 8, top - 1, 1, 1, hair.base);
					this.fill(ctx, 11, top - 1, 1, 1, hair.base);
					this.fill(ctx, 14, top - 1, 1, 1, hair.base);
					return;
				case "curly":
					this.fill(ctx, 7, top - 1, 9, 3, hair.base);
					this.fill(ctx, 8, top - 1, 7, 1, hair.highlight);
					this.fill(ctx, 7, top, 1, 1, hair.shadow);
					this.fill(ctx, 15, top, 1, 1, hair.shadow);
					this.fill(ctx, 7, top + 2, 1, 2, hair.shadow);
					return;
				case "afro":
					this.fill(ctx, 6, top - 1, 11, 4, hair.base);
					this.fill(ctx, 8, top - 1, 7, 1, hair.highlight);
					this.fill(ctx, 6, top + 2, 1, 2, hair.shadow);
					return;
				case "wavy":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 7, top + 3, 1, 1, hair.shadow);
					this.fill(ctx, 7, top + 5, 1, 1, hair.base);
					return;
				case "undercut":
					this.fill(ctx, 8, top, 7, 2, hair.base);
					this.fill(ctx, 8, top + 1, 2, 1, hair.shadow);
					this.fill(ctx, 10, top, 5, 1, hair.highlight);
					return;
				case "medium":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 7, top + 2, 1, 5, hair.shadow);
					return;
				case "bob":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 7, top + 2, 1, 7, hair.shadow);
					return;
				case "bun":
					this.fill(ctx, 8, top, 7, 2, hair.base);
					this.fill(ctx, 10, top - 2, 3, 3, hair.base);
					this.fill(ctx, 10, top - 2, 3, 1, hair.highlight);
					return;
				case "mullet":
					this.fill(ctx, 8, top, 7, 2, hair.base);
					this.fill(ctx, 8, top, 7, 1, hair.highlight);
					this.fill(ctx, 7, top + 2, 2, 8, hair.shadow);
					return;
				case "pigtails":
					this.fill(ctx, 8, top, 7, 2, hair.base);
					this.fill(ctx, 8, top, 7, 1, hair.highlight);
					this.fill(ctx, 7, top + 2, 1, 6, hair.shadow);
					this.fill(ctx, 14, top + 2, 1, 5, hair.shadow);
					return;
				case "pompadour":
					this.fill(ctx, 8, top - 2, 8, 4, hair.base);
					this.fill(ctx, 12, top - 2, 4, 1, hair.highlight);
					return;
				case "coils":
					this.fill(ctx, 8, top - 1, 6, 1, hair.base);
					this.fill(ctx, 7, top, 8, 3, hair.base);
					for (let x = 8; x <= 14; x += 2) this.fill(ctx, x, top, 1, 1, hair.highlight);
					for (let x = 7; x <= 13; x += 2) this.fill(ctx, x, top + 1, 1, 1, hair.shadow);
					this.fill(ctx, 7, top + 2, 1, 2, hair.shadow);
					return;
				case "locs":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 6, top + 2, 4, 9, hair.base);
					this.fill(ctx, 7, top + 3, 1, 8, hair.outline);
					this.fill(ctx, 9, top + 3, 1, 7, hair.shadow);
					this.fill(ctx, 6, top + 5, 1, 1, hair.shadow);
					this.fill(ctx, 8, top + 8, 1, 1, hair.shadow);
					return;
				case "braids":
					this.fill(ctx, 7, top, 8, 2, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					for (let i = 0; i < 12; i++) {
						this.fill(ctx, 6, top + 2 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
						this.fill(ctx, 8, top + 2 + i, 1, 1, i % 2 ? hair.base : hair.shadow);
					}
					return;
				case "cornrows":
					this.fill(ctx, 8, top + 1, 7, 2, hair.shadow);
					this.fill(ctx, 8, top + 1, 7, 1, hair.base);
					for (let x = 9; x <= 14; x += 2) this.fill(ctx, x, top + 1, 1, 2, hair.outline);
					return;
				case "pixie":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 13, top + 3, 3, 1, hair.base);
					this.fill(ctx, 7, top + 2, 1, 3, hair.shadow);
					return;
				case "long_bangs":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top + 2, 2, 9, hair.shadow);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 12, top + 3, 4, 1, hair.base);
					return;
				case "long_wavy":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					for (let i = 0; i < 10; i++) this.fill(ctx, i % 4 < 2 ? 6 : 7, top + 2 + i, 2, 1, i % 4 < 2 ? hair.base : hair.shadow);
					return;
				case "curly_long":
					this.fill(ctx, 7, top - 1, 9, 3, hair.base);
					this.fill(ctx, 8, top - 1, 7, 1, hair.highlight);
					for (let i = 0; i < 9; i++) {
						this.fill(ctx, i % 2 ? 5 : 6, top + 2 + i, 4, 1, hair.base);
						this.fill(ctx, i % 2 ? 7 : 6, top + 2 + i, 1, 1, hair.shadow);
					}
					return;
				case "space_buns":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 8, top - 2, 3, 2, hair.base);
					this.fill(ctx, 12, top - 2, 3, 2, hair.shadow);
					this.fill(ctx, 8, top - 2, 2, 1, hair.highlight);
					return;
				case "side_braid":
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					for (let i = 0; i < 9; i++) this.fill(ctx, 9, top + 3 + i, 2, 1, i % 2 ? hair.shadow : hair.base);
					return;
				default:
					this.fill(ctx, 7, top, 8, 3, hair.base);
					this.fill(ctx, 7, top, 8, 1, hair.highlight);
					this.fill(ctx, 7, top + 2, 1, 2, hair.shadow);
					return;
			}
		}
		facialHair(ctx, bob, type, hair, skin) {
			switch (type) {
				case "stubble":
					this.fill(ctx, 12, 10 + bob, 3, 1, skin.deep);
					return;
				case "goatee":
					this.fill(ctx, 13, 10 + bob, 2, 2, hair.base);
					return;
				case "mustache":
					this.fill(ctx, 13, 9 + bob, 2, 1, hair.base);
					return;
				case "full_beard":
					this.fill(ctx, 12, 9 + bob, 3, 3, hair.base);
					this.fill(ctx, 15, 8 + bob, 1, 3, hair.shadow);
					return;
				case "mutton_chops":
					this.fill(ctx, 12, 8 + bob, 1, 3, hair.base);
					this.fill(ctx, 12, 10 + bob, 2, 1, hair.shadow);
					return;
				case "soul_patch":
					this.fill(ctx, 14, 10 + bob, 1, 1, hair.base);
					return;
				case "van_dyke":
					this.fill(ctx, 13, 9 + bob, 2, 1, hair.base);
					this.fill(ctx, 14, 10 + bob, 1, 2, hair.base);
					return;
				case "handlebar":
					this.fill(ctx, 12, 9 + bob, 4, 1, hair.base);
					this.fill(ctx, 12, 8 + bob, 1, 1, hair.base);
					this.fill(ctx, 15, 8 + bob, 1, 1, hair.base);
					return;
				case "chinstrap":
					this.fill(ctx, 12, 8 + bob, 1, 3, hair.base);
					this.fill(ctx, 12, 10 + bob, 3, 1, hair.shadow);
					return;
				default: return;
			}
		}
		headwear(ctx, bob, type, cloth) {
			const top = 2 + bob;
			switch (type) {
				case "cap":
					this.fill(ctx, 7, top, 8, 2, cloth.primary);
					this.fill(ctx, 14, top + 1, 3, 1, cloth.secondary);
					return;
				case "pilot_cap":
					this.fill(ctx, 7, top, 8, 2, cloth.primary);
					this.fill(ctx, 14, top + 1, 3, 1, cloth.secondary);
					this.fill(ctx, 9, top + 1, 5, 1, cloth.accent);
					return;
				case "bandana":
					this.fill(ctx, 7, top + 1, 8, 2, cloth.accent);
					return;
				case "beanie":
					this.fill(ctx, 7, top - 1, 8, 3, cloth.secondary);
					return;
				case "headset":
					this.fill(ctx, 8, top + 3, 1, 3, "#303030");
					this.fill(ctx, 8, top + 3, 7, 1, "#303030");
					return;
				case "goggles_up":
					this.fill(ctx, 8, top, 8, 1, "#403020");
					this.fill(ctx, 12, top, 2, 1, "#80c0d0");
					return;
				case "fedora":
					this.fill(ctx, 6, top + 1, 11, 1, darkenColor(cloth.primary, .2));
					this.fill(ctx, 8, top - 1, 7, 2, cloth.primary);
					this.fill(ctx, 8, top, 7, 1, darkenColor(cloth.primary, .35));
					return;
				case "tricorn":
					this.fill(ctx, 6, top + 1, 11, 1, "#2c2018");
					this.fill(ctx, 6, top, 1, 1, "#2c2018");
					this.fill(ctx, 16, top, 1, 1, "#2c2018");
					this.fill(ctx, 8, top - 1, 7, 2, "#3a2c20");
					this.fill(ctx, 8, top + 1, 7, 1, "#c8a040");
					return;
				case "helmet":
					this.fill(ctx, 7, top - 1, 9, 4, "#6a7078");
					this.fill(ctx, 8, top - 1, 6, 1, "#8a9098");
					this.fill(ctx, 7, top + 2, 9, 1, "#4a5058");
					return;
				case "hardhat":
					this.fill(ctx, 7, top - 1, 9, 3, "#d8c030");
					this.fill(ctx, 6, top + 1, 11, 1, "#b0a028");
					this.fill(ctx, 8, top - 1, 4, 1, "#f0d848");
					return;
				case "hood":
					this.fill(ctx, 7, top - 1, 9, 3, cloth.primary);
					this.fill(ctx, 7, top + 2, 2, 6, cloth.primary);
					this.fill(ctx, 7, top + 1, 9, 1, darkenColor(cloth.primary, .3));
					return;
				case "beret":
					this.fill(ctx, 7, top, 6, 2, cloth.primary);
					this.fill(ctx, 7, top, 6, 1, lightenColor(cloth.primary, .15));
					this.fill(ctx, 12, top + 1, 1, 1, cloth.accent);
					return;
				case "cowboy":
					this.fill(ctx, 6, top + 1, 11, 1, "#8a5c34");
					this.fill(ctx, 9, top - 1, 5, 2, "#a87040");
					this.fill(ctx, 9, top, 5, 1, "#6c4420");
					return;
				case "visor_hat":
					this.fill(ctx, 13, top + 2, 4, 1, cloth.primary);
					this.fill(ctx, 8, top + 1, 7, 1, cloth.secondary);
					return;
				case "turban":
					this.fill(ctx, 7, top - 1, 9, 3, cloth.secondary);
					this.fill(ctx, 8, top, 7, 1, darkenColor(cloth.secondary, .2));
					this.fill(ctx, 10, top - 1, 2, 1, cloth.accent);
					return;
				case "bowler":
					this.fill(ctx, 8, top, 7, 2, cloth.primary);
					this.fill(ctx, 7, top + 2, 9, 1, darkenColor(cloth.primary, .28));
					return;
				case "top_hat":
					this.fill(ctx, 9, top - 3, 5, 5, cloth.primary);
					this.fill(ctx, 7, top + 2, 9, 1, darkenColor(cloth.primary, .3));
					this.fill(ctx, 9, top, 5, 1, cloth.accent);
					return;
				case "ushanka":
					this.fill(ctx, 7, top, 9, 3, cloth.secondary);
					this.fill(ctx, 7, top + 2, 2, 3, cloth.primary);
					this.fill(ctx, 14, top + 2, 2, 3, cloth.primary);
					return;
				case "headband":
					this.fill(ctx, 7, top + 2, 9, 1, cloth.accent);
					return;
				case "hijab": {
					const fold = darkenColor(cloth.primary, .3);
					this.fill(ctx, 7, top - 1, 9, 3, cloth.primary);
					this.fill(ctx, 8, top - 1, 6, 1, lightenColor(cloth.primary, .14));
					this.fill(ctx, 6, top + 2, 5, 10, cloth.primary);
					this.fill(ctx, 10, top + 9, 5, 3, cloth.primary);
					this.fill(ctx, 10, top + 3, 1, 6, fold);
					this.fill(ctx, 11, top + 2, 5, 1, fold);
					this.fill(ctx, 6, top + 4, 1, 8, fold);
					return;
				}
				default: return;
			}
		}
		/**
		* The READABLE accessory subset — eye-line hardware, earring, mask.
		* Eye color / scars / cybernetics stay portrait-only (unreadable at 24×28).
		* Un-mirrored head space: eye at (13,6), face front x12..15.
		*/
		accessories(ctx, bob, accessories) {
			for (const acc of accessories) switch (acc) {
				case "glasses":
					this.fill(ctx, 12, 6 + bob, 3, 1, "#20242c");
					this.fill(ctx, 14, 6 + bob, 1, 1, "#8ab8c8");
					break;
				case "shades":
					this.fill(ctx, 12, 6 + bob, 4, 1, "#101018");
					break;
				case "visor":
					this.fill(ctx, 12, 6 + bob, 4, 1, "#60c8d8");
					this.fill(ctx, 12, 6 + bob, 1, 1, "#2a8898");
					break;
				case "goggles":
					this.fill(ctx, 12, 6 + bob, 3, 2, "#3a3a30");
					this.fill(ctx, 13, 6 + bob, 1, 1, "#80c0d0");
					break;
				case "eyepatch":
				case "eyepatch_right":
					this.fill(ctx, 13, 6 + bob, 1, 1, "#0a0a0e");
					this.fill(ctx, 11, 5 + bob, 2, 1, "#0a0a0e");
					break;
				case "earring":
					this.fill(ctx, 9, 8 + bob, 1, 1, "#e8c860");
					break;
				case "mask":
					this.fill(ctx, 12, 8 + bob, 4, 3, "#4a5058");
					this.fill(ctx, 13, 9 + bob, 2, 1, "#3a4048");
					break;
				case "monocle":
					this.fill(ctx, 14, 6 + bob, 2, 1, "#c8a040");
					this.fill(ctx, 14, 6 + bob, 1, 1, "#80b0c8");
					break;
				case "cigar":
					this.fill(ctx, 15, 9 + bob, 3, 1, "#8a5830");
					this.fill(ctx, 18, 9 + bob, 1, 1, "#d8b048");
					break;
				case "necklace":
					this.fill(ctx, 12, 11 + bob, 3, 1, "#d8b050");
					break;
				case "nose_ring": this.fill(ctx, 15, 7 + bob, 1, 1, "#c8a040");
			}
		}
	};
	var PARTS = [
		"head",
		"torso",
		"armL",
		"armR",
		"legL",
		"legR"
	];
	var TEMPLATE$1 = [
		".HHHH.",
		"HHHHHH",
		"HHHHHH",
		"HHHHHH",
		"HHHHHH",
		".HHHH.",
		"ATTTTB",
		"ATTTTB",
		"ATTTTB",
		"ATTTTB",
		"ATTTTB",
		".LLRR.",
		".LLRR.",
		".LLRR.",
		".LLRR.",
		".LLRR."
	];
	var LETTERS$1 = {
		H: "head",
		T: "torso",
		A: "armL",
		B: "armR",
		L: "legL",
		R: "legR"
	};
	/** The part of each cell ('' where the template is empty). */
	var PART_OF = TEMPLATE$1.flatMap((row) => row.split("").map((c) => LETTERS$1[c] ?? ""));
	function cellAt(x, y) {
		return x < 0 || y < 0 || x >= 6 || y >= 16 ? -1 : y * 6 + x;
	}
	function cellX(cell) {
		return cell % 6;
	}
	function cellY(cell) {
		return Math.floor(cell / 6);
	}
	function partOf(cell) {
		return PART_OF[cell] ?? "";
	}
	/** A whole body. */
	function fresh() {
		const body = /* @__PURE__ */ new Uint8Array(96);
		for (let cell = 0; cell < 96; cell++) body[cell] = PART_OF[cell] ? 1 : 0;
		return body;
	}
	/** Every living cell. */
	function living(body) {
		const cells = [];
		for (let cell = 0; cell < 96; cell++) if (body[cell]) cells.push(cell);
		return cells;
	}
	/** Rows of a leg still standing, counted down from the hip (0 to LEG_ROWS). Half a row still stands. */
	function legLength(body, leg) {
		const x = leg === "legL" ? 1 : 3;
		let rows = 0;
		for (let y = 11; y < 16; y++) {
			if (!body[cellAt(x, y)] && !body[cellAt(x + 1, y)]) break;
			rows++;
		}
		return rows;
	}
	/** Rows the body has sunk because its legs are shorter: the longer leg carries it. */
	function sink(body) {
		return 5 - Math.max(legLength(body, "legL"), legLength(body, "legR"));
	}
	// src/doll/look.ts
	/**
	* The doll's colours, from the same identity and palettes the portrait and the walker use, and the colour of every
	* cell for four facings. One pixel each: skin, hair, eyes, a hat or a covering, a beard, the clothes.
	*/
	var FACINGS = [
		"front",
		"back",
		"left",
		"right"
	];
	/** The walker's own pants and boots, so the doll and the walker dress alike. */
	var PANTS = "#34343c";
	var BOOTS = "#1e1e26";
	var RAW = ["#a8101c", "#6e0c16"];
	var LABCOAT = "#d8d8d0";
	var BARE = /* @__PURE__ */ new Set(["bald", "shaved"]);
	var SHORT = /* @__PURE__ */ new Set(["buzz"]);
	var LONG = /* @__PURE__ */ new Set([
		"long",
		"long_wavy",
		"curly_long",
		"ponytail",
		"side_braid",
		"braids",
		"locs",
		"long_bangs",
		"pigtails",
		"mullet"
	]);
	var FULL_BEARD = /* @__PURE__ */ new Set([
		"full_beard",
		"mutton_chops",
		"chinstrap"
	]);
	var CHIN = /* @__PURE__ */ new Set([
		"goatee",
		"van_dyke",
		"soul_patch"
	]);
	var LIP = /* @__PURE__ */ new Set(["mustache", "handlebar"]);
	var FRAMES = /* @__PURE__ */ new Set(["hijab", "hood"]);
	/** The colour of a hat on the doll, as the walker paints it. */
	function hatOf(headwear, cloth) {
		switch (headwear) {
			case "":
			case "none": return null;
			case "hardhat": return {
				colour: "#d8c030",
				kind: "crown"
			};
			case "helmet": return {
				colour: "#6a7078",
				kind: "crown"
			};
			case "cowboy": return {
				colour: "#a87040",
				kind: "crown"
			};
			case "beanie":
			case "turban":
			case "ushanka": return {
				colour: cloth.secondary,
				kind: "crown"
			};
			case "bandana":
			case "headband": return {
				colour: cloth.accent,
				kind: "band"
			};
			case "goggles_up": return {
				colour: "#403020",
				kind: "band"
			};
			case "headset": return {
				colour: "#303030",
				kind: "ears"
			};
			case "bicorne": return {
				colour: cloth.primary,
				kind: "crown"
			};
			case "admiral_hat": return {
				colour: "#1a1c26",
				kind: "crown"
			};
			case "captain_cap": return {
				colour: "#e6e4dc",
				kind: "crown"
			};
			case "kerchief": return {
				colour: cloth.primary,
				kind: "crown"
			};
			default: return {
				colour: cloth.primary,
				kind: "crown"
			};
		}
	}
	/** The doll's colours for an identity (from resolveIdentity). */
	function dollLook(id, options = {}) {
		const skin = getSkinPalette(id.skinTone);
		const hair = getHairPalette(id.hairColor);
		const eye = getEyePalette(id.eyeColor);
		const cloth = getClothingPalette(id.clothingColor);
		const family = GARMENT_FAMILY[id.clothing] ?? "slim";
		const labcoat = id.clothing === "labcoat";
		const shirt = options.shirt ?? (labcoat ? LABCOAT : cloth.primary);
		const sleeve = options.shirt ? darkenColor(options.shirt, .3) : id.clothing === "tank" ? skin.base : labcoat ? LABCOAT : cloth.secondary;
		const legs = family === "suit" ? labcoat ? LABCOAT : options.shirt ?? cloth.primary : PANTS;
		const frame = FRAMES.has(id.headwear) ? cloth.primary : "";
		return {
			skin: skin.base,
			skinDark: skin.shadow,
			hair: hair.base,
			hairDark: hair.shadow,
			eye: darkenColor(eye.iris, .6),
			eyewear: EYEWEAR.find((e) => id.accessories?.includes(e)) ?? "",
			shirt,
			shirtDark: darkenColor(shirt, .3),
			sleeve,
			pants: legs,
			boots: BOOTS,
			scalp: BARE.has(id.hairStyle) ? "none" : SHORT.has(id.hairStyle) ? "short" : "full",
			long: LONG.has(id.hairStyle),
			hat: frame ? {
				colour: frame,
				kind: "crown"
			} : hatOf(id.headwear, cloth),
			frame,
			beard: FULL_BEARD.has(id.facialHair) ? "full" : CHIN.has(id.facialHair) ? "chin" : LIP.has(id.facialHair) ? "lip" : "",
			hem: family === "drape",
			raw: options.raw ?? RAW
		};
	}
	/** Eyewear colours, as the walker paints them. */
	var LENS = "#8ab8c8";
	var RIM = "#20242c";
	var SHADES = "#101018";
	var VISOR = "#60c8d8";
	var GOGGLE_RIM = "#3a3a30";
	var PATCH = "#0a0a0e";
	/** The eye row with eyewear on: the colour of column x, or '' to paint the face as usual. eyes = the two eye columns. */
	function eyewearColour(kind, x, eyes) {
		const [a, b] = [eyes[0], eyes[eyes.length - 1]];
		const on = x === a || x === b;
		const between = x > a && x < b;
		switch (kind) {
			case "glasses": return on ? LENS : between ? RIM : "";
			case "goggles": return on ? LENS : between ? GOGGLE_RIM : "";
			case "shades": return on || between ? SHADES : "";
			case "visor": return on || between ? VISOR : "";
			case "monocle": return x === b ? LENS : "";
			case "eyepatch": return x === a ? PATCH : "";
			case "eyepatch_right": return x === b ? PATCH : "";
			default: return "";
		}
	}
	/** Which columns of the head are its sides from this facing: the near cheek shows the face, the far side hair. */
	function backSide(facing, x) {
		return facing === "left" ? x === 5 : facing === "right" ? x === 0 : x === 0 || x === 5;
	}
	/** The columns of the two eyes, by facing (lists made once: this runs for every cell of every doll drawn). */
	var EYES_LEFT = [0, 2];
	var EYES_RIGHT = [3, 5];
	var EYES_FRONT = [1, 4];
	/** The colour of one cell of a whole body. */
	function cellColour(look, cell, facing = "front", blink = false) {
		const x = cellX(cell);
		const y = cellY(cell);
		const hair = look.scalp === "none" ? look.skin : look.hair;
		if (y <= 5) {
			const crown = look.hat?.kind === "crown" ? look.hat.colour : "";
			if (y === 0) return crown || hair;
			if (y === 1) return crown || (look.hat?.kind === "band" ? look.hat.colour : look.scalp === "full" ? look.hair : look.skin);
			if (facing === "back") {
				if (look.frame) return look.frame;
				if (y === 5) return look.long ? look.hair : look.skinDark;
				return look.scalp === "full" ? look.hair : look.scalp === "short" && y === 2 ? look.hair : look.skin;
			}
			if (backSide(facing, x) && y <= 4) {
				if (look.frame) return look.frame;
				if (y === 2 && look.hat?.kind === "ears") return look.hat.colour;
				if (look.scalp === "full" && (y === 2 || look.long)) return look.hair;
			}
			if (y === 2 && look.eyewear.startsWith("eyepatch")) {
				const eyes = facing === "left" ? EYES_LEFT : facing === "right" ? EYES_RIGHT : EYES_FRONT;
				if (eyewearColour(look.eyewear, x, eyes)) return PATCH;
			}
			if (y === 3) {
				const eyes = facing === "left" ? EYES_LEFT : facing === "right" ? EYES_RIGHT : EYES_FRONT;
				const worn = look.eyewear ? eyewearColour(look.eyewear, x, eyes) : "";
				if (worn) return worn;
				if (!blink && eyes.includes(x)) return look.eye;
			}
			if (y === 4 && look.beard === "lip") {
				if ((facing === "left" ? [1] : facing === "right" ? [4] : [2, 3]).includes(x)) return look.hair;
			}
			if (y === 5) {
				if (look.beard === "full" && !(facing === "left" && x === 4) && !(facing === "right" && x === 1)) return look.hair;
				if (look.beard === "chin") {
					if ((facing === "left" ? [1, 2] : facing === "right" ? [3, 4] : [2, 3]).includes(x)) return look.hair;
				}
				return look.frame && (x === 1 || x === 4) ? look.frame : look.skinDark;
			}
			return look.skin;
		}
		if (y <= 10) {
			if (x === 0 || x === 5) return y === 10 ? look.skin : look.sleeve;
			if (y === 6 && facing === "back" && look.long && !look.frame) return look.hair;
			if (y === 10) return look.pants === "#34343c" ? PANTS : look.shirtDark;
			return x === 4 ? look.shirtDark : look.shirt;
		}
		if (y === 11 && look.hem) return x === 1 || x === 2 ? look.shirt : look.shirtDark;
		return y >= 15 ? look.boots : look.pants;
	}
	/** True when a living cell borders a hole where the body used to be: it shows raw. */
	function torn(cells, cell) {
		const x = cellX(cell);
		const y = cellY(cell);
		return hole(cells, cellAt(x - 1, y)) || hole(cells, cellAt(x + 1, y)) || hole(cells, cellAt(x, y - 1)) || hole(cells, cellAt(x, y + 1));
	}
	/** A cell of the body's shape that is gone. */
	function hole(cells, other) {
		return other >= 0 && !!PART_OF[other] && !cells[other];
	}
	/** The colour a cell shows now: its own, or raw where the body is torn next to it. */
	function shownColour(cells, look, cell, facing = "front", blink = false) {
		if (torn(cells, cell)) return (cell * 7 + cellY(cell)) % 3 === 0 ? look.raw[1] : look.raw[0];
		return cellColour(look, cell, facing, blink);
	}
	/** Every cell of a whole body has a colour (for checks). */
	function paintedCells(look, facing) {
		const out = [];
		for (let cell = 0; cell < 96; cell++) if (PART_OF[cell]) out.push(cellColour(look, cell, facing));
		return out;
	}
	var LIT = /* @__PURE__ */ new Map();
	/**
	* A colour under a light: multiplied with it, part by part, the way a scene lights its ground and its walls. Drawing
	* takes the same light (drawDoll, dollPixels, drawCrowd, crowdPixels), so a doll standing in a scene is lit by the
	* scene's hour. Each colour is worked out once for a light.
	*/
	function lit(colour, light) {
		if (!light || colour.length !== 7 || colour[0] !== "#") return colour;
		const key = typeof light === "string" ? light : light.join(",");
		let seen = LIT.get(key);
		if (!seen) {
			if (LIT.size > 32) LIT.clear();
			seen = /* @__PURE__ */ new Map();
			LIT.set(key, seen);
		}
		let out = seen.get(colour);
		if (out === void 0) {
			const l = typeof light === "string" ? [
				1,
				3,
				5
			].map((i) => parseInt(light.slice(i, i + 2), 16)) : light;
			out = "#" + [
				1,
				3,
				5
			].map((i, c) => Math.max(0, Math.min(255, Math.round(parseInt(colour.slice(i, i + 2), 16) * l[c] / 255))).toString(16).padStart(2, "0")).join("");
			seen.set(colour, out);
		}
		return out;
	}
	// src/doll/held.ts
	var held_exports = /* @__PURE__ */ __exportAll({
		BLASTER: () => BLASTER,
		HELD_DIRECTIONS: () => 16,
		TINY_BLASTER: () => TINY_BLASTER,
		drawHeld: () => drawHeld,
		heldDirection: () => heldDirection,
		heldPixels: () => heldPixels,
		heldProblems: () => heldProblems
	});
	/** A small blaster, the sample item (6 x 2). */
	var BLASTER = {
		pal: [
			"#0b0d10",
			"#59626f",
			"#9aa5b3",
			"#ff5a4f"
		],
		rows: [".11123", ".0...."],
		gripX: 1,
		gripY: 0
	};
	/** The blaster for the 3 x 8 crowd doll: two pixels. */
	var TINY_BLASTER = {
		pal: ["#59626f", "#ff5a4f"],
		rows: ["01"],
		gripX: 0,
		gripY: 0
	};
	function paletteIndex(char) {
		return char >= "a" ? char.charCodeAt(0) - 87 : Number(char);
	}
	/** Problems in a piece of art (uneven rows, a colour not in the palette, a grip outside it). Empty when sound. */
	function heldProblems(art) {
		const problems = [];
		if (!art.rows.length) return ["no rows"];
		const width = art.rows[0].length;
		art.rows.forEach((row, y) => {
			if (row.length !== width) problems.push(`row ${y} is ${row.length} wide, not ${width}`);
			for (const char of row) {
				if (char === ".") continue;
				const index = paletteIndex(char);
				if (!Number.isInteger(index) || index < 0 || index >= art.pal.length) problems.push(`row ${y} uses "${char}", which is not in the palette`);
			}
		});
		if (art.gripX < 0 || art.gripX >= width || art.gripY < 0 || art.gripY >= art.rows.length) problems.push("the grip is outside the art");
		return problems;
	}
	/** The drawn direction nearest to an angle (radians, 0 = right, clockwise on screen), 0 to directions - 1. */
	function heldDirection(angle, directions = 16) {
		const step = Math.PI * 2 / directions;
		return (Math.round(angle / step) % directions + directions) % directions;
	}
	/**
	* The art pointing in one of its directions, as pixels from the grip. Pointing left it is turned over so its top
	* stays up. Where two pixels land on one, the part nearer the hand shows.
	*/
	function heldPixels(art, direction, directions = 16) {
		const angle = direction * Math.PI * 2 / directions;
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);
		const upright = cos < -.01 ? -1 : 1;
		const taken = /* @__PURE__ */ new Map();
		for (let column = art.rows[0].length - 1; column >= 0; column--) art.rows.forEach((row, rowIndex) => {
			const char = row[column];
			if (char === ".") return;
			const along = column - art.gripX;
			const across = (rowIndex - art.gripY) * upright;
			const x = Math.round(along * cos - across * sin);
			const y = Math.round(along * sin + across * cos);
			taken.set(`${x},${y}`, {
				x,
				y,
				colour: art.pal[paletteIndex(char)]
			});
		});
		return Array.from(taken.values());
	}
	/** Draw the art at a grip point on a canvas, each pixel `scale` canvas pixels. */
	function drawHeld(ctx, art, direction, x, y, scale = 1, directions = 16) {
		const s = Math.max(1, Math.round(scale));
		for (const p of heldPixels(art, direction, directions)) {
			ctx.fillStyle = p.colour;
			ctx.fillRect(x + p.x * s, y + p.y * s, s, s);
		}
	}
	// src/doll/pose.ts
	var REST = Object.freeze({
		facing: "front",
		x: 0,
		y: 0,
		upperY: 0,
		legL: [0, 0],
		legR: [0, 0],
		armL: 0,
		armR: 0,
		armLX: 0,
		armRX: 0,
		blink: false,
		flash: false,
		stepL: [0, 0],
		stepR: [0, 0],
		swingL: 0,
		swingR: 0,
		way: 0,
		aim: -1,
		kick: 0,
		flat: false
	});
	/** A fresh pose to change (REST is frozen). */
	function restPose(facing = "front") {
		return {
			...REST,
			facing,
			legL: [0, 0],
			legR: [0, 0],
			stepL: [0, 0],
			stepR: [0, 0]
		};
	}
	/** One text per distinct frame, for caching drawn frames. */
	function poseKey(pose) {
		return [
			pose.facing,
			pose.x,
			pose.y,
			pose.upperY,
			pose.legL.join("."),
			pose.legR.join("."),
			pose.armL,
			pose.armR,
			pose.armLX,
			pose.armRX,
			pose.blink ? "b" : "",
			pose.flash ? "f" : "",
			pose.stepL.join("."),
			pose.stepR.join("."),
			pose.swingL,
			pose.swingR,
			pose.way,
			pose.aim,
			pose.kick,
			pose.flat ? "F" : ""
		].join(",");
	}
	/** Which way a doll looks, from an angle (0 = right, clockwise on screen: PI/2 = down, towards the viewer). */
	function facingOf(angle) {
		const x = Math.cos(angle);
		if (Math.abs(x) >= .5) return x < 0 ? "left" : "right";
		return Math.sin(angle) > 0 ? "front" : "back";
	}
	/** How far a foot is from under the hip in each quarter of a step, as a share of the reach. */
	var SWING = [
		1,
		.5,
		0,
		-.5
	];
	function away(n) {
		return (n < 0 ? -Math.round(-n) : Math.round(n)) + 0;
	}
	/**
	* A frame of the stride, 0 to WALK_FRAMES - 1, running with the ground covered. A step is four frames: the lead
	* foot lands ahead with the other behind; the body sinks onto it; the back foot comes off the ground and passes;
	* it swings ahead. Then the other leg. `dirX`, `dirY` is the way it walks on screen (any length): going across,
	* the legs swing apart and together; going up or down the screen they only lift in turn. A hanging arm swings
	* against its leg.
	*/
	function stridePose(pose, frame, dirX, dirY = 0) {
		const length = Math.hypot(dirX, dirY);
		return stride$1(pose, frame, length > .01 ? away(2 * dirX / length) : 0, dirX);
	}
	function stride$1(pose, frame, reach, dirX) {
		const f = (Math.floor(frame) % 8 + 8) % 8;
		const k = f % 4;
		const ahead = away(reach * SWING[k]);
		const lead = [ahead, 0];
		const trail = [0 - ahead, k >= 2 ? 1 : 0];
		pose.stepR = f < 4 ? lead : trail;
		pose.stepL = f < 4 ? trail : lead;
		pose.swingR = Math.max(-1, Math.min(1, 0 - pose.stepR[0]));
		pose.swingL = Math.max(-1, Math.min(1, 0 - pose.stepL[0]));
		pose.way = dirX > .3 ? 1 : dirX < -.3 ? -1 : 0;
		if (k === 1) pose.upperY = 1;
		return pose;
	}
	/** The frame of the stride after walking this many cells. */
	function frameOf(walked) {
		return Math.floor(Math.max(0, walked) * 2 / STRIDE_CELLS) % 8;
	}
	/**
	* The walk in four frames, for a host that keeps four: `phase` 0 to 3 is feet down, the left leg coming through,
	* feet down, the right leg coming through (stridePose has all eight). `dirX` is the way it goes across.
	*/
	function walkPose(pose, phase, dirX) {
		const way = dirX > .3 ? 1 : dirX < -.3 ? -1 : 0;
		return stride$1(pose, [
			1,
			2,
			5,
			6
		][(Math.floor(phase) % 4 + 4) % 4], way * 2, dirX);
	}
	/**
	* A doll with no legs. Still: both hands on the ground, holding the body up. Moving, in four phases with the ground
	* covered: one hand reaches out and plants, the body is hauled after it and drops, then the other hand.
	*/
	function crawlPose(pose, phase, dirX, moving) {
		pose.flat = true;
		pose.armL = 1;
		pose.armR = 1;
		if (!moving) return pose;
		const reach = dirX > .3 ? 1 : dirX < -.3 ? -1 : 0;
		if (phase === 0) {
			pose.armLX = reach;
			pose.armL = reach ? 1 : 2;
		} else if (phase === 2) {
			pose.armRX = reach;
			pose.armR = reach ? 1 : 2;
		} else {
			pose.x += reach;
			pose.upperY = 1;
			pose.armL = 0;
			pose.armR = 0;
		}
		return pose;
	}
	/**
	* A frame of work. `beat` counts up (a rung climbed, a step taken, a pass of the torch); `dirX` is the way the doll
	* faces or goes across.
	*   climb: hand over hand, the opposite knee up; draw it facing 'back' on a ladder or side on on stairs.
	*   weld:  the near arm held out and up at the work, a small dip every fourth beat.
	*   carry: a walk with both arms held out in front (the host draws what is carried at gripOf).
	*   kneel: down on one knee, both hands low at the work.
	*   reach: one arm straight up at something overhead, swapping arms now and then.
	*/
	function workPose(pose, work, beat, dirX = 0) {
		const reach = dirX > .3 ? 1 : dirX < -.3 ? -1 : 0, b = (beat % 4 + 4) % 4;
		pose.flat = true;
		if (work === "climb") {
			if (b % 2 === 0) {
				pose.armL = -2;
				pose.legR = [reach, -1];
			} else {
				pose.armR = -2;
				pose.legL = [reach, -1];
			}
			pose.upperY = b === 3 ? 1 : 0;
		} else if (work === "weld") {
			pose.armR = -1;
			pose.armRX = reach;
			pose.armL = reach ? 0 : -1;
			pose.armLX = reach;
			pose.upperY = b === 3 ? 1 : 0;
		} else if (work === "carry") {
			walkPose(pose, b, dirX);
			pose.swingL = 0;
			pose.swingR = 0;
			pose.armLX = reach;
			pose.armRX = reach;
		} else if (work === "kneel") {
			pose.y += 1;
			pose.legL = [0, -1];
			pose.legR = [reach, -1];
			pose.armL = 1;
			pose.armR = 1;
			pose.armLX = reach;
			pose.armRX = reach;
			pose.upperY = b === 1 ? 1 : 0;
		} else {
			if (Math.floor(beat / 8) % 2 === 0) pose.armR = -3;
			else pose.armL = -3;
			pose.upperY = b === 0 ? 1 : 0;
		}
		return pose;
	}
	/** Cells walked for each quarter of a stride (four phases make one stride). */
	var STRIDE_CELLS = 3.5;
	/** A breath: in and out, the body a pixel lower for the first 35% of it. */
	var BREATH_MS = 1700;
	/** One blink in each slot of this length, at a time the seed picks. */
	var BLINK_SLOT_MS = 3800;
	/** A small seeded hash in 0..1. */
	function noise$1(seed, n) {
		let h = Math.imul((seed | 0) ^ 739982445, 695872825) ^ Math.imul(n | 0, 1759714724);
		h = Math.imul(h ^ h >>> 15, 2246822507);
		h = Math.imul(h ^ h >>> 13, 3266489909);
		return ((h ^ h >>> 16) >>> 0) / 4294967296;
	}
	/** The walk or crawl phase (0 to 3) after walking this many cells. */
	function phaseOf(walked) {
		return Math.floor(Math.max(0, walked) / STRIDE_CELLS) % 4;
	}
	/** True while a seed's doll is blinking at this moment (seeded, the same on every screen). */
	function blinkingAt(seed, now) {
		const slot = Math.floor(now / BLINK_SLOT_MS);
		const at = slot * BLINK_SLOT_MS + noise$1(seed, slot) * 3670;
		return now >= at && now < at + 130;
	}
	/** What a doll is doing at a moment: a pure function of its seed, the clock and the cue. */
	function dollPoseAt(seed, now, cue = {}) {
		const pose = restPose(cue.facing ?? "front");
		const phase = phaseOf(cue.walked ?? 0);
		const dirX = cue.dirX ?? 0;
		if (cue.work) {
			const moved = cue.work === "climb" || cue.work === "carry";
			workPose(pose, cue.work, moved ? cue.moving ? phase : 0 : cue.calm ? 0 : Math.floor((now + noise$1(seed, -2) * 260 * 4) / 260), dirX);
		} else if (cue.crawl) crawlPose(pose, phase, dirX, !!cue.moving);
		else if (cue.moving) {
			if (cue.dirY == null) stride$1(pose, frameOf(cue.walked ?? 0), (dirX > .3 ? 1 : dirX < -.3 ? -1 : 0) * 2, dirX);
			else stridePose(pose, frameOf(cue.walked ?? 0), dirX, cue.dirY);
		} else if (!cue.calm && (now + noise$1(seed, -1) * 1700) % 1700 < 595) pose.upperY = 1;
		if (!cue.calm && blinkingAt(seed, now) || cue.blinkAt != null && now >= cue.blinkAt && now < cue.blinkAt + 130) pose.blink = true;
		if (cue.aim != null && !cue.crawl && !cue.work) pose.aim = heldDirection(cue.aim);
		if (cue.shotAt != null && now >= cue.shotAt && now - cue.shotAt < 70) {
			if (pose.aim >= 0) pose.kick = 1;
			else if (pose.facing === "right") pose.x -= 1;
			else if (pose.facing === "left") pose.x += 1;
		}
		if (cue.hitAt != null && now >= cue.hitAt) {
			if (now - cue.hitAt < 110) {
				const angle = cue.hitAngle ?? 0;
				pose.x += Math.round(Math.cos(angle));
				pose.y += Math.round(Math.sin(angle));
			}
			pose.flash = now - cue.hitAt < 70;
		}
		pose.x = Math.max(-2, Math.min(2, pose.x));
		pose.y = Math.max(-2, Math.min(2, pose.y));
		return pose;
	}
	// src/doll/draw.ts
	/**
	* Drawing a doll: a list of coloured pixels on its frame (no canvas needed), or straight onto a canvas at any whole
	* scale. The frame is the grid with MARGIN pixels of room on each side for the parts a pose shifts. The soles stay
	* on the same row of the frame: a body that lost its legs sinks to them.
	*/
	var FRAME_WIDTH = 10;
	var FRAME_HEIGHT = 20;
	/** The row of the frame the soles stand on. */
	var SOLES_ROW = 17;
	/** Legs first, then the torso and the head, then the arms over them. */
	var ORDER$1 = [
		"legL",
		"legR",
		"torso",
		"head",
		"armL",
		"armR"
	];
	/** Side on: the far leg and the far arm first, the near arm over everything. */
	var ORDER_RIGHT = [
		"armL",
		"legL",
		"legR",
		"torso",
		"head",
		"armR"
	];
	var ORDER_LEFT = [
		"armR",
		"legR",
		"legL",
		"torso",
		"head",
		"armL"
	];
	var WHOLE$1 = fresh();
	/** The cells of each part (worked out once). */
	var CELLS_OF = {};
	for (const part of ORDER$1) {
		CELLS_OF[part] = [];
		for (let cell = 0; cell < 96; cell++) if (PART_OF[cell] === part) CELLS_OF[part].push(cell);
	}
	function count$1(body, part) {
		let n = 0;
		const list = CELLS_OF[part];
		for (let i = 0; i < list.length; i++) if (body[list[i]]) n++;
		return n;
	}
	/** True when the doll is drawn side on: one leg behind the other, one arm over the body. */
	function sideOn(pose) {
		return !pose.flat && (pose.facing === "left" || pose.facing === "right");
	}
	/** The arm that holds what the doll aims: the one on the side it aims to, or the other when that one is gone. */
	function gunArm(body, pose) {
		let want;
		if (pose.facing === "right") want = "armR";
		else if (pose.facing === "left") want = "armL";
		else want = Math.cos(pose.aim * Math.PI * 2 / 16) < -.01 ? "armL" : "armR";
		const other = want === "armL" ? "armR" : "armL";
		return count$1(body, want) < 2 && count$1(body, other) >= 2 ? other : want;
	}
	/** The column the shoulders are on when the doll is side on. */
	function shoulderColumn(pose) {
		return pose.facing === "right" ? 3 : 2;
	}
	var HAND = [0, 0];
	/**
	* Where the hand that holds the item is, on the grid (not moved by the pose yet). Side on, the hand is out in
	* front of the chest and goes round with the aim. Facing the viewer it is low beside the hip, facing away it is
	* up beside the shoulder: there the item is clear of the body, so it shows whichever way it points.
	*/
	function handAt(pose, arm) {
		const angle = pose.aim * Math.PI * 2 / 16;
		const cos = Math.cos(angle), sin = Math.sin(angle);
		if (pose.facing === "left" || pose.facing === "right") {
			HAND[0] = shoulderColumn(pose) + Math.round(3 * cos);
			HAND[1] = 8 + Math.round(2 * sin);
		} else {
			HAND[0] = arm === "armR" ? 6 : -1;
			HAND[1] = pose.facing === "back" ? 7 : 9;
		}
		if (pose.kick) {
			HAND[0] -= Math.round(cos) * pose.kick;
			HAND[1] -= Math.round(sin) * pose.kick;
		}
		return HAND;
	}
	/**
	* Every pixel of a doll in a pose, in drawing order: `each(x, y, colour, cell, part)` on its frame. The one place
	* that knows where a pixel goes; dollPixels lists what it says and drawDoll draws it, with nothing made on the way.
	*/
	function eachPixel$1(cells, look, pose, each) {
		const body = cells ?? WHOLE$1;
		const down = cells ? sink(body) : 0;
		const side = sideOn(pose);
		const order = !side ? ORDER$1 : pose.facing === "right" ? ORDER_RIGHT : ORDER_LEFT;
		const far = !side ? "" : pose.facing === "right" ? "legL" : "legR";
		const holds = pose.aim >= 0 ? gunArm(body, pose) : "";
		const standing = !pose.stepL[0] && !pose.stepL[1] && !pose.stepR[0] && !pose.stepR[1] && !pose.upperY;
		const column = shoulderColumn(pose);
		let handX = 0, handY = 0;
		if (holds) {
			const hand = handAt(pose, holds);
			handX = hand[0];
			handY = hand[1];
		}
		for (let p = 0; p < order.length; p++) {
			const part = order[p];
			if (side && holds && part === holds) continue;
			drawPart(part);
		}
		if (side && holds) drawPart(holds);
		function drawPart(part) {
			const leg = part === "legL" || part === "legR";
			const arm = part === "armL" || part === "armR";
			const left = part === "legL" || part === "armL";
			const step = left ? pose.stepL : pose.stepR;
			const list = CELLS_OF[part];
			for (let i = 0; i < list.length; i++) {
				const cell = list[i];
				if (!body[cell]) continue;
				let x = cellX(cell), y = cellY(cell);
				if (leg) {
					const row = y - 11;
					const lean = step[0] * row / 4;
					x += (left ? pose.legL[0] : pose.legR[0]) + (lean < 0 ? -Math.round(-lean) : Math.round(lean));
					y += (left ? pose.legL[1] : pose.legR[1]) - (step[1] >= 1 && row >= 2 ? 1 : 0) - (step[1] >= 2 && row >= 4 ? 1 : 0);
					if (side) {
						x += left ? 1 : -1;
						if (part === far && standing) x += pose.facing === "right" ? -1 : 1;
					}
				} else {
					y += pose.upperY;
					if (arm) {
						const along = y - pose.upperY - 6;
						if (part === holds) {
							const sx = side ? column : x, sy = 6 + pose.upperY, hy = handY + pose.upperY;
							if (side) {
								x = sx + Math.round((handX - sx) * along / 4);
								y = sy + Math.round((hy - sy) * along / 4);
							} else {
								const drop = Math.abs(hy - sy), reach = Math.abs(handX - sx);
								const at = Math.round(along * (drop + reach) / 4);
								y = sy + Math.sign(hy - sy) * Math.min(at, drop);
								x = sx + Math.sign(handX - sx) * Math.max(0, at - drop);
							}
						} else {
							y += left ? pose.armL : pose.armR;
							x += left ? pose.armLX : pose.armRX;
							if (side) x = column + (left ? pose.armLX : pose.armRX) + (along >= 3 ? left ? pose.swingL : pose.swingR : 0);
						}
					}
				}
				let colour = pose.flash ? "#ffffff" : cells ? shownColour(body, look, cell, pose.facing, pose.blink) : cellColour(look, cell, pose.facing, pose.blink);
				if (part === far && !pose.flash) colour = lit(colour, FAR_LIGHT);
				each(2 + x + pose.x, 2 + y + pose.y + down, colour, cell, part);
			}
		}
	}
	/** The shade on the far leg of a doll seen side on. */
	var FAR_LIGHT = "#b4b4c0";
	/** The pixels of a doll in a pose, in drawing order, on its FRAME_WIDTH x FRAME_HEIGHT frame. */
	function dollPixels(cells, look, pose = REST, light) {
		const out = [];
		eachPixel$1(cells, look, pose, (x, y, colour, cell, part) => {
			out.push({
				x,
				y,
				colour: lit(colour, light),
				cell,
				part
			});
		});
		return out;
	}
	/**
	* Draw a doll onto a canvas with its frame's top left at x, y, each pixel `scale` canvas pixels. Clears nothing.
	* `light` is the light of the scene it stands in (see lit): every colour is multiplied with it.
	*/
	function drawDoll(ctx, cells, look, pose = REST, x = 0, y = 0, scale = 1, light) {
		const s = Math.max(1, Math.round(scale));
		let last = "";
		eachPixel$1(cells, look, pose, (px, py, colour) => {
			if (colour !== last) {
				ctx.fillStyle = lit(colour, light);
				last = colour;
			}
			ctx.fillRect(x + px * s, y + py * s, s, s);
		});
	}
	/** A doll on a canvas of its own (FRAME_WIDTH x FRAME_HEIGHT times scale). */
	function dollCanvas(cells, look, pose = REST, scale = 1) {
		const s = Math.max(1, Math.round(scale));
		const canvas = document.createElement("canvas");
		canvas.width = FRAME_WIDTH * s;
		canvas.height = FRAME_HEIGHT * s;
		drawDoll(canvas.getContext("2d"), cells, look, pose, 0, 0, s);
		return canvas;
	}
	/**
	* Where the hands are on the frame in this pose (for something held: see held.ts), and whether the item goes behind
	* the body. With `pose.aim` set (a doll that aims what it holds) this is the hand of the arm that reaches to the
	* grip, `direction` is the one of the item's 16 drawings to use, and the item is drawn first with the doll over it,
	* so the hand closes on the grip and a stock tucks in behind the body.
	*/
	function gripOf(cells, pose = REST) {
		const body = cells ?? WHOLE$1;
		if (pose.aim >= 0) {
			const hand = handAt(pose, gunArm(body, pose));
			return {
				x: 2 + hand[0] + pose.x,
				y: 2 + hand[1] + sink(body) + pose.y + pose.upperY,
				behind: true,
				direction: pose.aim
			};
		}
		return {
			x: 5 + pose.x,
			y: 10 + sink(body) + pose.y + pose.upperY,
			behind: pose.facing === "back"
		};
	}
	var M = 2;
	var TEMPLATE = [
		"HHH",
		"HHH",
		"ATB",
		"ATB",
		"ATB",
		"LTR",
		"L.R",
		"L.R"
	];
	var LETTERS = {
		H: "head",
		T: "torso",
		A: "armL",
		B: "armR",
		L: "legL",
		R: "legR"
	};
	var CELLS = [];
	TEMPLATE.forEach((row, y) => row.split("").forEach((c, x) => {
		if (LETTERS[c]) CELLS.push({
			x,
			y,
			part: LETTERS[c]
		});
	}));
	/** The colour of one pixel of the crowd doll standing. */
	function crowdColour(look, x, y, facing = "front") {
		const hair = look.scalp === "full" ? look.hair : look.skin;
		if (y === 0) return look.hat && look.hat.kind !== "ears" ? look.hat.colour : hair;
		if (y === 1) {
			if (look.frame) return x === 1 && facing !== "back" ? look.skin : look.frame;
			if (facing === "back") return look.scalp === "full" ? look.hair : look.skinDark;
			const behind = facing === "left" ? x === 2 : facing === "right" ? x === 0 : false;
			if (look.scalp === "full" && (behind || look.long && x !== 1)) return look.hair;
			return look.skin;
		}
		if (y <= 4) {
			if (x !== 1) return y === 4 ? look.skin : look.sleeve;
			return y === 4 ? look.pants === "#34343c" ? PANTS : look.shirtDark : look.shirt;
		}
		if (y === 5 && look.hem) return look.shirt;
		return y === 7 ? look.boots : look.pants;
	}
	/**
	* The pixels of a crowd doll on its CROWD_FRAME x CROWD_FRAME frame. Standing it takes the pose's facing, steps
	* (the legs; an arm swing jars at this size), flinch and kick; the breath and blink are left out too.
	*/
	function crowdPixels(look, pose = REST, options = {}) {
		const out = [];
		eachPixel(look, pose, options, (x, y, colour, part) => {
			out.push({
				x,
				y,
				colour: lit(colour, options.light),
				part
			});
		});
		return out;
	}
	var ORDER = [
		"legL",
		"legR",
		"torso",
		"head",
		"armL",
		"armR"
	];
	/** Every pixel of a crowd doll, in drawing order: crowdPixels lists them, drawCrowd draws them with nothing made on the way. */
	function eachPixel(look, pose, options, each) {
		const white = pose.flash;
		if (options.down || options.crawl) {
			const headRight = pose.facing !== "left" && pose.facing !== "back";
			for (const c of CELLS) each(M + (headRight ? 7 - c.y : c.y) + pose.x, 9 - (2 - c.x), white ? "#ffffff" : crowdColour(look, c.x, c.y, "front"), c.part);
			if (options.crawl) {
				const reach = (options.phase ?? 0) % 2 === 0;
				each((headRight ? 10 + (reach ? 1 : 0) : 1 - (reach ? 1 : 0)) + pose.x, 9, white ? "#ffffff" : look.skin, headRight ? "armR" : "armL");
			}
			return;
		}
		const left = Math.floor(9 / 2);
		for (let p = 0; p < ORDER.length; p++) {
			const part = ORDER[p];
			let dx = pose.x + left;
			let dy = pose.y + M;
			if (part === "legL") {
				dx += pose.legL[0] + (pose.stepL[1] ? pose.way : 0);
				dy += pose.legL[1] - (pose.stepL[1] ? 1 : 0);
			} else if (part === "legR") {
				dx += pose.legR[0] + (pose.stepR[1] ? pose.way : 0);
				dy += pose.legR[1] - (pose.stepR[1] ? 1 : 0);
			}
			for (const c of CELLS) {
				if (c.part !== part) continue;
				each(c.x + dx, c.y + dy, white ? "#ffffff" : crowdColour(look, c.x, c.y, pose.facing), part);
			}
		}
	}
	/** Draw a crowd doll with its frame's top left at x, y, each pixel `scale` canvas pixels. Clears nothing. */
	function drawCrowd(ctx, look, pose = REST, x = 0, y = 0, scale = 1, options = {}) {
		const s = Math.max(1, Math.round(scale));
		let last = "";
		eachPixel(look, pose, options, (px, py, colour) => {
			if (colour !== last) {
				ctx.fillStyle = lit(colour, options.light);
				last = colour;
			}
			ctx.fillRect(x + px * s, y + py * s, s, s);
		});
	}
	/** A crowd doll on a canvas of its own. */
	function crowdCanvas(look, pose = REST, scale = 1, options = {}) {
		const s = Math.max(1, Math.round(scale));
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 12 * s;
		drawCrowd(canvas.getContext("2d"), look, pose, 0, 0, s, options);
		return canvas;
	}
	/** Where the crowd doll's hand is on its frame (for something held), and whether the item goes behind it. */
	function crowdGripOf(pose = REST) {
		return {
			x: Math.floor(9 / 2) + (pose.facing === "right" ? 2 : pose.facing === "left" ? 0 : 1) + pose.x,
			y: 5 + pose.y,
			behind: pose.facing === "back"
		};
	}
	// src/doll/sprites.ts
	/**
	* Kept doll pictures. A doll in one pose is the same hundred rectangles every frame until the pose changes; here it
	* is drawn once, a pixel a pixel, into a small canvas of its own (10 x 20, under 1 KB) and after that costs one
	* drawImage, scaled up as it is drawn. For a screen with many dolls.
	*
	*   const sprites = new Doll.DollSprites();
	*   ctx.imageSmoothingEnabled = false;
	*   sprites.draw(ctx, cells, look, pose, x, y, scale);        // in place of Doll.drawDoll(...)
	*   sprites.drawCrowd(ctx, look, pose, x, y, scale, options); // in place of Doll.drawCrowd(...)
	*
	* Set ctx.imageSmoothingEnabled = false (as for any pixel art that is scaled): a kept picture is used only then,
	* and it is then the picture drawDoll gives, pixel for pixel, where the doll lands on whole canvas pixels.
	* Anything else is drawn the plain way: a canvas that smooths, a position between pixels, a pose that reaches
	* outside the doll's frame, a canvas set to draw see-through or with another blend, the kit's shortcuts switched
	* off (setAvatarPerf({ cache: false })).
	*
	* A picture is kept the second time it is asked for (a pose seen once costs nothing extra), keyed by the look
	* (the object dollLook gave: hold it, do not make it again each frame), the pose and what is left of the body.
	* Kept pictures are capped by their pixels; when the cap is reached they are all let go and kept again as they
	* come back.
	*/
	/** One more small whole number (-8 to 7) onto a key; -1 when it does not fit. */
	function pack(n, v) {
		return n < 0 || v !== (v | 0) || v < -8 || v > 7 ? -1 : n * 16 + v + 8;
	}
	/**
	* A pose as one number (nothing is made: this runs for every doll of every frame), with `extra` (0 to 15) on top.
	* -1 for a pose with a part moved by a fraction or by more than 8: such a doll is off whole pixels or outside its
	* frame (the margin is 2), and is drawn the plain way. The stride and the aim are a second number: strideNumber.
	*/
	function poseNumber(p, extra) {
		let n = extra * 4 + (p.facing === "front" ? 0 : p.facing === "back" ? 1 : p.facing === "left" ? 2 : 3);
		n = pack(pack(pack(n, p.x), p.y), p.upperY);
		n = pack(pack(pack(pack(n, p.legL[0]), p.legL[1]), p.legR[0]), p.legR[1]);
		n = pack(pack(pack(pack(n, p.armL), p.armR), p.armLX), p.armRX);
		return n < 0 ? -1 : n * 4 + (p.blink ? 2 : 0) + (p.flash ? 1 : 0);
	}
	/** The rest of a pose as one number: the stride, the swing of the arms, the aim and its kick. 0 for a doll at rest. */
	function strideNumber(p) {
		let n = pack(pack(pack(pack(1, p.stepL[0]), p.stepL[1]), p.stepR[0]), p.stepR[1]);
		n = pack(pack(pack(pack(n, p.swingL), p.swingR), p.way), p.kick);
		if (n < 0 || p.aim !== (p.aim | 0) || p.aim < -1 || p.aim > 15) return -1;
		return ((n - STRIDE_REST) * 17 + p.aim + 1) * 2 + (p.flat ? 1 : 0);
	}
	var STRIDE_REST = 6585616520;
	/** What is left of a body, as two numbers. */
	function bodyText(cells) {
		let a = 2166136261, b = 2654435761;
		for (let i = 0; i < cells.length; i++) {
			a = Math.imul(a ^ cells[i], 16777619);
			b = Math.imul(b + cells[i] + i, 2246822507) ^ b >>> 15;
		}
		return "|" + (a >>> 0) + "." + (b >>> 0);
	}
	var DollSprites = class {
		/** `maxPixels`: how many pixels of kept pictures to hold at most (a doll's frame is 200, a crowd doll's 144). */
		constructor(maxPixels = 1 << 18) {
			this.maxPixels = maxPixels;
			this.stats = {
				kept: 0,
				pixels: 0,
				hits: 0,
				plain: 0
			};
			this.byLook = /* @__PURE__ */ new WeakMap();
			this.maps = /* @__PURE__ */ new Set();
		}
		/** Doll.drawDoll with the picture kept: the same arguments, the same pixels. */
		draw(ctx, cells, look, pose = REST, x = 0, y = 0, scale = 1) {
			const n = poseNumber(pose, 0), m = n < 0 ? -1 : strideNumber(pose);
			if (m >= 0 && this.usable(ctx, x, y)) {
				const map = this.mapOf(look, m);
				const k = cells ? n + bodyText(cells) : n;
				let had = map.get(k);
				if (had === void 0 || had === 1) had = this.sighted(look, map, k, had, FRAME_WIDTH, FRAME_HEIGHT, cells, pose, null);
				if (had !== 1 && had !== 2) {
					const s = Math.max(1, Math.round(scale));
					this.stats.hits++;
					if (s === 1) ctx.drawImage(had, x, y);
					else ctx.drawImage(had, x, y, FRAME_WIDTH * s, FRAME_HEIGHT * s);
					return;
				}
			}
			this.stats.plain++;
			drawDoll(ctx, cells, look, pose, x, y, scale);
		}
		/** Doll.drawCrowd with the picture kept: the same arguments, the same pixels. */
		drawCrowd(ctx, look, pose = REST, x = 0, y = 0, scale = 1, options = {}) {
			const n = poseNumber(pose, 8 + (options.down ? 1 : 0) + (options.crawl ? 2 + ((options.phase ?? 0) % 2 === 0 ? 0 : 4) : 0));
			const m = n < 0 ? -1 : strideNumber(pose);
			if (m >= 0 && this.usable(ctx, x, y)) {
				const map = this.mapOf(look, m);
				let had = map.get(n);
				if (had === void 0 || had === 1) had = this.sighted(look, map, n, had, 12, 12, null, pose, options);
				if (had !== 1 && had !== 2) {
					const s = Math.max(1, Math.round(scale));
					this.stats.hits++;
					if (s === 1) ctx.drawImage(had, x, y);
					else ctx.drawImage(had, x, y, 12 * s, 12 * s);
					return;
				}
			}
			this.stats.plain++;
			drawCrowd(ctx, look, pose, x, y, scale, options);
		}
		/** Let every kept picture go (a level left behind). */
		clear() {
			for (const m of this.maps) m.clear();
			this.maps.clear();
			this.stats.kept = 0;
			this.stats.pixels = 0;
		}
		/** Can a kept picture stand in for the rectangles on this canvas, at this place? */
		usable(ctx, x, y) {
			return PERF.cache && ctx.imageSmoothingEnabled === false && x === Math.round(x) && y === Math.round(y) && ctx.globalAlpha === 1 && ctx.globalCompositeOperation === "source-over";
		}
		mapOf(look, stride) {
			let strides = this.byLook.get(look);
			if (!strides) this.byLook.set(look, strides = /* @__PURE__ */ new Map());
			let map = strides.get(stride);
			if (!map) strides.set(stride, map = /* @__PURE__ */ new Map());
			return map;
		}
		/** A doll with no picture yet. The first sighting is only noted; the second makes the picture, if it fits its frame. */
		sighted(look, map, k, had, w, h, cells, pose, crowd) {
			if (had === void 0) {
				map.set(k, 1);
				this.maps.add(map);
				return 1;
			}
			const list = crowd ? crowdPixels(look, pose, crowd) : dollPixels(cells, look, pose);
			for (const p of list) if (p.x < 0 || p.y < 0 || p.x >= w || p.y >= h) {
				map.set(k, 2);
				return 2;
			}
			if (this.stats.pixels + w * h > this.maxPixels) {
				this.clear();
				this.maps.add(map);
			}
			const canvas = document.createElement("canvas");
			canvas.width = w;
			canvas.height = h;
			const c = canvas.getContext("2d");
			if (crowd) drawCrowd(c, look, pose, 0, 0, 1, crowd);
			else drawDoll(c, cells, look, pose, 0, 0, 1);
			map.set(k, canvas);
			this.stats.kept++;
			this.stats.pixels += w * h;
			return canvas;
		}
	};
	// src/doll/index.ts
	var doll_exports = /* @__PURE__ */ __exportAll({
		ARM_SIZE: () => 5,
		BLINK_MS: () => 130,
		BLINK_SLOT_MS: () => BLINK_SLOT_MS,
		BOOTS: () => BOOTS,
		BREATH_MS: () => BREATH_MS,
		CELLS: () => 96,
		CROWD_FRAME: () => 12,
		CROWD_GROUND: () => 9,
		CROWD_HEIGHT: () => 8,
		CROWD_WIDTH: () => 3,
		DollSprites: () => DollSprites,
		FACINGS: () => FACINGS,
		FLASH_MS: () => 70,
		FLINCH_MS: () => 110,
		FRAME_HEIGHT: () => FRAME_HEIGHT,
		FRAME_WIDTH: () => FRAME_WIDTH,
		GRIP_ROW: () => 8,
		HEAD_ROWS: () => 6,
		HEIGHT: () => 16,
		LEGS_TOP: () => 11,
		LEG_ROWS: () => 5,
		MARGIN: () => 2,
		PANTS: () => PANTS,
		PARTS: () => PARTS,
		PART_OF: () => PART_OF,
		RAW: () => RAW,
		RECOIL_MS: () => 70,
		REST: () => REST,
		SOLES_ROW: () => SOLES_ROW,
		STRIDE_CELLS: () => STRIDE_CELLS,
		TEMPLATE: () => TEMPLATE$1,
		TORSO_BOTTOM: () => 10,
		TORSO_TOP: () => 6,
		WALK_FRAMES: () => 8,
		WIDTH: () => 6,
		WORK_MS: () => 260,
		blinkingAt: () => blinkingAt,
		cellAt: () => cellAt,
		cellColour: () => cellColour,
		cellX: () => cellX,
		cellY: () => cellY,
		crawlPose: () => crawlPose,
		crowdCanvas: () => crowdCanvas,
		crowdColour: () => crowdColour,
		crowdGripOf: () => crowdGripOf,
		crowdPixels: () => crowdPixels,
		dollCanvas: () => dollCanvas,
		dollLook: () => dollLook,
		dollPixels: () => dollPixels,
		dollPoseAt: () => dollPoseAt,
		drawCrowd: () => drawCrowd,
		drawDoll: () => drawDoll,
		facingOf: () => facingOf,
		frameOf: () => frameOf,
		fresh: () => fresh,
		gripOf: () => gripOf,
		legLength: () => legLength,
		lit: () => lit,
		living: () => living,
		paintedCells: () => paintedCells,
		partOf: () => partOf,
		phaseOf: () => phaseOf,
		poseKey: () => poseKey,
		restPose: () => restPose,
		shownColour: () => shownColour,
		sink: () => sink,
		stridePose: () => stridePose,
		torn: () => torn,
		walkPose: () => walkPose,
		workPose: () => workPose
	});
	// src/doll/wounds.ts
	/**
	* A doll is its pixels: the optional body model that lets a doll be shot apart. A shot is traced through the grid and
	* the first living cell it meets is the hit; cells that are hit are destroyed, and cells no longer joined to the
	* torso fall off. Pure functions over the grid in grid.ts, with no engine.
	*
	* The numbers that decide a game (how hard each part takes a hit, when a limb counts as lost, what kills) are
	* DEFAULT_RULES: pass your own to any function that takes `rules`.
	*/
	var DEFAULT_RULES = Object.freeze({
		zones: Object.freeze({
			head: 1.7,
			torso: 1,
			armL: .55,
			armR: .55,
			legL: .6,
			legR: .6
		}),
		legLostAt: 3,
		armLostAt: 1,
		headlessUnder: 11,
		cutRows: 2,
		speed: Object.freeze([
			1,
			.65,
			.35
		])
	});
	/** Rules with some fields changed. */
	function rulesWith(changes) {
		return {
			...DEFAULT_RULES,
			...changes,
			zones: {
				...DEFAULT_RULES.zones,
				...changes.zones
			}
		};
	}
	var LINKS = Array.from({ length: 96 }, () => []);
	function link(a, b) {
		if (a >= 0 && b >= 0 && PART_OF[a] && PART_OF[b]) {
			LINKS[a].push(b);
			LINKS[b].push(a);
		}
	}
	for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) {
		const cell = cellAt(x, y);
		if (!PART_OF[cell]) continue;
		const right = cellAt(x + 1, y);
		const below = cellAt(x, y + 1);
		if (right >= 0 && PART_OF[right] === PART_OF[cell]) link(cell, right);
		if (below >= 0 && PART_OF[below] === PART_OF[cell]) link(cell, below);
	}
	for (let x = 1; x <= 4; x++) {
		link(cellAt(x, 5), cellAt(x, 6));
		link(cellAt(x, 10), cellAt(x, 11));
	}
	link(cellAt(0, 6), cellAt(1, 6));
	link(cellAt(5, 6), cellAt(4, 6));
	/** The cells a cell holds on to (and is held by). */
	function linksOf(cell) {
		return LINKS[cell] ?? [];
	}
	var WHOLE = fresh();
	/** The body as a short text: '' when whole, else the lost cells as hex (4 cells a character, 24 characters). */
	function encode(body) {
		let text = "";
		let any = false;
		for (let i = 0; i < 96; i += 4) {
			let nibble = 0;
			for (let bit = 0; bit < 4; bit++) if (WHOLE[i + bit] && !body[i + bit]) nibble |= 1 << bit;
			any = any || nibble > 0;
			text += nibble.toString(16);
		}
		return any ? text : "";
	}
	/** A body from its text. Anything that is not such a text is a whole body. */
	function decode(text) {
		const body = fresh();
		if (typeof text !== "string" || text.length !== 24) return body;
		for (let i = 0; i < 96; i += 4) {
			const nibble = parseInt(text[i / 4], 16);
			if (!Number.isFinite(nibble)) continue;
			for (let bit = 0; bit < 4; bit++) if (nibble & 1 << bit) body[i + bit] = 0;
		}
		return body;
	}
	function count(body, part) {
		let total = 0;
		for (let cell = 0; cell < 96; cell++) if (body[cell] && PART_OF[cell] === part) total++;
		return total;
	}
	/** What a body can still do. */
	function condition(body, rules = DEFAULT_RULES) {
		const legs = (legLength(body, "legL") <= rules.legLostAt ? 1 : 0) + (legLength(body, "legR") <= rules.legLostAt ? 1 : 0);
		const arms = (count(body, "armL") <= rules.armLostAt ? 1 : 0) + (count(body, "armR") <= rules.armLostAt ? 1 : 0);
		const headless = count(body, "head") < rules.headlessUnder;
		const gone = (y) => !body[cellAt(1, y)] && !body[cellAt(2, y)] && !body[cellAt(3, y)] && !body[cellAt(4, y)];
		const need = Math.max(1, rules.cutRows);
		let cut = false;
		for (let y = 6; y + need - 1 <= 10 && !cut; y++) {
			cut = true;
			for (let k = 0; k < need; k++) cut = cut && gone(y + k);
		}
		return {
			legs,
			arms,
			headless,
			cut,
			fatal: headless || cut,
			stumps: legs + arms
		};
	}
	/** How fast a body moves, as a share of full speed, with this many legs lost. */
	function speedFactor(legs, rules = DEFAULT_RULES) {
		return rules.speed[Math.max(0, Math.min(2, legs))];
	}
	/** How much of a hit a part takes. */
	function zoneOf(part, rules = DEFAULT_RULES) {
		return rules.zones[part];
	}
	/**
	* The grid of a doll standing with its soles at solesY, centred on x, at `px` world pixels a cell.
	* A body whose legs are shorter sinks (the longer leg carries it).
	*/
	function standAt(body, x, solesY, px = 1) {
		return {
			left: x - 6 * px / 2,
			top: solesY - (16 - sink(body)) * px,
			px
		};
	}
	/** World position of the centre of a cell. */
	function cellCentre(at, cell) {
		return {
			x: at.left + (cellX(cell) + .5) * at.px,
			y: at.top + (cellY(cell) + .5) * at.px
		};
	}
	/**
	* The first living cell met by a shot flying from x0, y0 to x1, y1 (world pixels) past a doll placed at `at`.
	* `half` is half the width of the shot in world pixels. Null when it touches nothing.
	*/
	function trace(body, at, x0, y0, x1, y1, half = 0) {
		const { left, top, px } = at;
		const right = left + 6 * px;
		const bottom = top + 16 * px;
		if (Math.max(x0, x1) < left - half || Math.min(x0, x1) > right + half || Math.max(y0, y1) < top - half || Math.min(y0, y1) > bottom + half) return null;
		const length = Math.hypot(x1 - x0, y1 - y0);
		const dx = length ? (x1 - x0) / length : 0;
		const dy = length ? (y1 - y0) / length : 0;
		const offsets = half > 0 ? [
			0,
			-half,
			half
		] : [0];
		const stride = px / 2;
		for (let step = 0; step <= length; step += stride) for (const offset of offsets) {
			const sx = x0 + dx * step - dy * offset;
			const sy = y0 + dy * step + dx * offset;
			const cell = cellAt(Math.floor((sx - left) / px), Math.floor((sy - top) / px));
			if (cell >= 0 && body[cell]) return {
				cell,
				part: PART_OF[cell],
				at: step,
				x: sx,
				y: sy
			};
		}
		return null;
	}
	/** The living cell nearest to a world point (a blast, a bite). -1 when nothing is left. */
	function nearestCell(body, at, x, y) {
		let best = -1;
		let bestDistance = Infinity;
		for (let cell = 0; cell < 96; cell++) {
			if (!body[cell]) continue;
			const c = cellCentre(at, cell);
			const distance = Math.hypot(c.x - x, c.y - y);
			if (distance < bestDistance) {
				bestDistance = distance;
				best = cell;
			}
		}
		return best;
	}
	/**
	* Destroy up to `amount` cells where a shot flying along dirX, dirY struck `cell`: the cell itself, then those
	* nearest the shot's path, further in before to the side, within `reach` cells. Returns the cells destroyed.
	* `random` jitters the order a little; pass a seeded one to repeat a wound.
	*/
	function carve(body, cell, dirX, dirY, amount, reach = 2.5, random = Math.random) {
		if (cell < 0 || amount <= 0) return [];
		const cx = cellX(cell);
		const cy = cellY(cell);
		const found = [];
		for (let other = 0; other < 96; other++) {
			if (!body[other]) continue;
			const ox = cellX(other) - cx;
			const oy = cellY(other) - cy;
			if (Math.hypot(ox, oy) > reach) continue;
			const along = ox * dirX + oy * dirY;
			const aside = Math.abs(ox * -dirY + oy * dirX);
			found.push({
				cell: other,
				score: other === cell ? -1 : aside * 1.6 + (along < 0 ? 1.5 - along : along * .4) + random() * .7
			});
		}
		found.sort((a, b) => a.score - b.score);
		const gone = found.slice(0, Math.max(1, Math.floor(amount))).map((item) => item.cell);
		for (const item of gone) body[item] = 0;
		return gone;
	}
	/** Remove every cell no longer joined to the torso (through living cells and joints). Returns them. */
	function detach(body) {
		const held = /* @__PURE__ */ new Uint8Array(96);
		const queue = [];
		for (let cell = 0; cell < 96; cell++) if (body[cell] && PART_OF[cell] === "torso") {
			held[cell] = 1;
			queue.push(cell);
		}
		while (queue.length) {
			const cell = queue.pop();
			for (const other of LINKS[cell]) if (body[other] && !held[other]) {
				held[other] = 1;
				queue.push(other);
			}
		}
		const fallen = [];
		for (let cell = 0; cell < 96; cell++) if (body[cell] && !held[cell]) {
			body[cell] = 0;
			fallen.push(cell);
		}
		return fallen;
	}
	/** Split cells into pieces: groups of cells that touch side to side or up and down. */
	function pieces(cells) {
		const left = new Set(cells);
		const groups = [];
		while (left.size) {
			const start = left.values().next().value;
			left.delete(start);
			const group = [start];
			for (let i = 0; i < group.length; i++) {
				const x = cellX(group[i]);
				const y = cellY(group[i]);
				for (const other of [
					cellAt(x - 1, y),
					cellAt(x + 1, y),
					cellAt(x, y - 1),
					cellAt(x, y + 1)
				]) if (left.has(other)) {
					left.delete(other);
					group.push(other);
				}
			}
			groups.push(group);
		}
		return groups;
	}
	/** One shot, start to end: carve where it hit, then let go of what is no longer held. */
	function shoot(body, hit, dirX, dirY, amount, reach = 2.5, random = Math.random) {
		return {
			gone: carve(body, hit, dirX, dirY, amount, reach, random),
			fallen: detach(body)
		};
	}
	// src/doll/pieces.ts
	/** What fell off a doll, ready to draw (kept apart from wounds.ts so a server needs no colours). */
	/**
	* What fell off, ready to draw: `body` is the body after the shot, `fallen` what detach returned. Each piece keeps
	* its colours, and is raw where it was torn from the rest. How the pieces fly and land is up to the game.
	*/
	function fallenPieces(body, fallen, look, facing = "front") {
		const was = body.slice();
		for (const cell of fallen) was[cell] = 1;
		return pieces(fallen).map((group) => ({
			cells: group,
			pixels: group.map((cell) => ({
				x: cellX(cell),
				y: cellY(cell),
				colour: shownColour(was, look, cell, facing)
			}))
		}));
	}
	// src/doll/hurt.ts
	var hurt_exports = /* @__PURE__ */ __exportAll({
		DEFAULT_RULES: () => DEFAULT_RULES,
		carve: () => carve,
		cellCentre: () => cellCentre,
		condition: () => condition,
		decode: () => decode,
		detach: () => detach,
		encode: () => encode,
		fallenPieces: () => fallenPieces,
		linksOf: () => linksOf,
		nearestCell: () => nearestCell,
		pieces: () => pieces,
		rulesWith: () => rulesWith,
		shoot: () => shoot,
		speedFactor: () => speedFactor,
		standAt: () => standAt,
		trace: () => trace,
		zoneOf: () => zoneOf
	});
	// src/doll/font.ts
	var font_exports = /* @__PURE__ */ __exportAll({
		GLYPH_HEIGHT: () => 5,
		GLYPH_WIDTH: () => 3,
		glyph: () => glyph,
		textCanvas: () => textCanvas,
		textPixels: () => textPixels,
		textWidth: () => textWidth
	});
	/**
	* A 3 x 5 pixel font for name tags over dolls: text made of the same pixels as everything else.
	* Capitals, digits and a little punctuation; lower case is drawn as capitals, anything else as a small box.
	*/
	var GLYPHS = {
		A: [
			"010",
			"101",
			"111",
			"101",
			"101"
		],
		B: [
			"110",
			"101",
			"110",
			"101",
			"110"
		],
		C: [
			"011",
			"100",
			"100",
			"100",
			"011"
		],
		D: [
			"110",
			"101",
			"101",
			"101",
			"110"
		],
		E: [
			"111",
			"100",
			"110",
			"100",
			"111"
		],
		F: [
			"111",
			"100",
			"110",
			"100",
			"100"
		],
		G: [
			"011",
			"100",
			"101",
			"101",
			"011"
		],
		H: [
			"101",
			"101",
			"111",
			"101",
			"101"
		],
		I: [
			"111",
			"010",
			"010",
			"010",
			"111"
		],
		J: [
			"001",
			"001",
			"001",
			"101",
			"010"
		],
		K: [
			"101",
			"101",
			"110",
			"101",
			"101"
		],
		L: [
			"100",
			"100",
			"100",
			"100",
			"111"
		],
		M: [
			"101",
			"111",
			"111",
			"101",
			"101"
		],
		N: [
			"110",
			"101",
			"101",
			"101",
			"101"
		],
		O: [
			"010",
			"101",
			"101",
			"101",
			"010"
		],
		P: [
			"110",
			"101",
			"110",
			"100",
			"100"
		],
		Q: [
			"010",
			"101",
			"101",
			"111",
			"011"
		],
		R: [
			"110",
			"101",
			"110",
			"101",
			"101"
		],
		S: [
			"011",
			"100",
			"010",
			"001",
			"110"
		],
		T: [
			"111",
			"010",
			"010",
			"010",
			"010"
		],
		U: [
			"101",
			"101",
			"101",
			"101",
			"111"
		],
		V: [
			"101",
			"101",
			"101",
			"101",
			"010"
		],
		W: [
			"101",
			"101",
			"111",
			"111",
			"101"
		],
		X: [
			"101",
			"101",
			"010",
			"101",
			"101"
		],
		Y: [
			"101",
			"101",
			"010",
			"010",
			"010"
		],
		Z: [
			"111",
			"001",
			"010",
			"100",
			"111"
		],
		"0": [
			"111",
			"101",
			"101",
			"101",
			"111"
		],
		"1": [
			"010",
			"110",
			"010",
			"010",
			"111"
		],
		"2": [
			"110",
			"001",
			"010",
			"100",
			"111"
		],
		"3": [
			"110",
			"001",
			"010",
			"001",
			"110"
		],
		"4": [
			"101",
			"101",
			"111",
			"001",
			"001"
		],
		"5": [
			"111",
			"100",
			"110",
			"001",
			"110"
		],
		"6": [
			"011",
			"100",
			"110",
			"101",
			"010"
		],
		"7": [
			"111",
			"001",
			"010",
			"010",
			"010"
		],
		"8": [
			"010",
			"101",
			"010",
			"101",
			"010"
		],
		"9": [
			"010",
			"101",
			"011",
			"001",
			"110"
		],
		"-": [
			"000",
			"000",
			"111",
			"000",
			"000"
		],
		_: [
			"000",
			"000",
			"000",
			"000",
			"111"
		],
		".": [
			"000",
			"000",
			"000",
			"000",
			"010"
		],
		"!": [
			"010",
			"010",
			"010",
			"000",
			"010"
		],
		"?": [
			"110",
			"001",
			"010",
			"000",
			"010"
		],
		"'": [
			"010",
			"010",
			"000",
			"000",
			"000"
		],
		" ": [
			"000",
			"000",
			"000",
			"000",
			"000"
		]
	};
	var BOX = [
		"111",
		"101",
		"101",
		"101",
		"111"
	];
	function glyph(char) {
		return GLYPHS[char.toUpperCase()] ?? BOX;
	}
	/** Pixels across a line of text (one clear column between letters). */
	function textWidth(text) {
		return text.length ? text.length * 4 - 1 : 0;
	}
	/** The lit pixels of a line of text, from its top left corner. */
	function textPixels(text) {
		const pixels = [];
		for (let i = 0; i < text.length; i++) {
			const rows = glyph(text[i]);
			for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (rows[y][x] === "1") pixels.push([i * 4 + x, y]);
		}
		return pixels;
	}
	/** A line of text on a canvas of its own, with a dark edge so it reads on anything, each pixel `scale` canvas pixels. */
	function textCanvas(text, colour, edge = "#05070a", scale = 1) {
		const s = Math.max(1, Math.round(scale));
		const canvas = document.createElement("canvas");
		canvas.width = (textWidth(text) + 2) * s;
		canvas.height = 7 * s;
		const ctx = canvas.getContext("2d");
		const pixels = textPixels(text);
		ctx.fillStyle = edge;
		for (const [x, y] of pixels) ctx.fillRect(x * s, y * s, 3 * s, 3 * s);
		ctx.fillStyle = colour;
		for (const [x, y] of pixels) ctx.fillRect((x + 1) * s, (y + 1) * s, s, s);
		return canvas;
	}
	// src/voxel/body.ts
	/**
	* The voxel doll's body: the 6 x 16 pixel doll made solid. Every doll pixel becomes `detail` voxels a side (two by
	* default: 12 wide, 32 tall), the head is given depth and rounded, and each voxel takes the colour the pixel doll
	* paints in the facing that voxel is seen from. So every hat, beard, eyewear and dress rule of the doll's look
	* carries over, and a pixel doll and a voxel doll of one identity are the same person.
	*
	* The body is ten rigid parts (head, torso, two upper arms, two forearms, two thighs, two shins), each a list of
	* voxels about its joint. A pose (pose.ts) gives each part a rotation and a place. Any renderer that draws parts of
	* voxels with one transform a part can draw it; sprite.ts draws it to pixels from any angle.
	*
	* Space, in voxels: x to the doll's column 0 (the left of the picture when it faces you), y up from the soles,
	* z the way it faces. Names follow the pixel doll: armL and legL are the ones on column 0's side.
	*/
	/** The parts in the order of their `index`. A part's parent always comes before it. */
	var VOXEL_PARTS = [
		"torso",
		"head",
		"armL",
		"foreL",
		"armR",
		"foreR",
		"legL",
		"shinL",
		"legR",
		"shinR"
	];
	var hexCache = /* @__PURE__ */ new Map();
	/** '#rrggbb' or '#rgb' to 0xRRGGBB. */
	function colourInt(hex) {
		let v = hexCache.get(hex);
		if (v !== void 0) return v;
		const h = hex.charAt(0) === "#" ? hex.slice(1) : hex;
		v = h.length === 3 ? parseInt(h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2), 16) : parseInt(h.slice(0, 6), 16);
		if (!Number.isFinite(v)) v = 16711935;
		hexCache.set(hex, v);
		return v;
	}
	function darker(c, k) {
		return Math.round((c >> 16 & 255) * k) << 16 | Math.round((c >> 8 & 255) * k) << 8 | Math.round((c & 255) * k);
	}
	var NB = [
		[
			1,
			0,
			0
		],
		[
			-1,
			0,
			0
		],
		[
			0,
			1,
			0
		],
		[
			0,
			-1,
			0
		],
		[
			0,
			0,
			1
		],
		[
			0,
			0,
			-1
		]
	];
	function makePart(name, parent, pivot, cubes, eyes) {
		const index = VOXEL_PARTS.indexOf(name), n = cubes.length;
		const part = {
			name,
			index,
			parent,
			pivot,
			n,
			x: new Float32Array(n),
			y: new Float32Array(n),
			z: new Float32Array(n),
			col: new Uint32Array(n),
			nrm: new Int8Array(n * 3),
			surf: new Uint8Array(n),
			alive: new Uint8Array(n).fill(1),
			kind: new Uint8Array(n)
		};
		const at = /* @__PURE__ */ new Set();
		for (const c of cubes) at.add(c.x + "," + c.y + "," + c.z);
		cubes.forEach((c, i) => {
			part.x[i] = c.x - pivot[0];
			part.y[i] = c.y - pivot[1];
			part.z[i] = c.z - pivot[2];
			part.col[i] = c.col;
			let nx = 0, ny = 0, nz = 0, open = 0;
			for (const d of NB) if (!at.has(c.x + d[0] + "," + (c.y + d[1]) + "," + (c.z + d[2]))) {
				nx += d[0];
				ny += d[1];
				nz += d[2];
				open++;
			}
			if (open) {
				part.surf[i] = 1;
				const l = Math.hypot(nx, ny, nz);
				if (l > 0) {
					part.nrm[i * 3] = Math.round(nx / l * 100);
					part.nrm[i * 3 + 1] = Math.round(ny / l * 100);
					part.nrm[i * 3 + 2] = Math.round(nz / l * 100);
				}
			}
			if (c.shut !== void 0 && c.shut !== c.col) eyes.push({
				part: index,
				i,
				open: c.col,
				shut: c.shut
			});
		});
		return part;
	}
	/**
	* The voxel body of a look (from Doll.dollLook). Build it once for a person and keep it: a pose moves its parts,
	* nothing in it changes but the eyes on a blink.
	*/
	function voxelBody(look, options = {}) {
		const U = Math.max(1, Math.min(4, Math.round(options.detail ?? 2)));
		const eyes = [];
		const colour = (px, row, facing, blink = false) => colourInt(cellColour(look, cellAt(px, row), facing, blink));
		const xOf = (px, j) => (2 - px) * U + j + .5;
		const yOf = (row, j) => (15 - row) * U + j + .5;
		const headW = 6 * U, headH = 6 * U, headD = 5 * U, bevel = Math.floor(U / 2);
		const headCubes = [];
		const inHead = (i, j, k) => {
			if (i < 0 || j < 0 || k < 0 || i >= headW || j >= headH || k >= headD) return false;
			const dx = Math.min(i, headW - 1 - i), dy = Math.min(j, headH - 1 - j), dz = Math.min(k, headD - 1 - k);
			if (dy < U && dx < U) return false;
			if (dy < U && dz < bevel) return false;
			if (dx + dz < bevel) return false;
			return true;
		};
		for (let i = 0; i < headW; i++) for (let j = 0; j < headH; j++) for (let k = 0; k < headD; k++) {
			if (!inHead(i, j, k)) continue;
			const px = 5 - Math.floor(i / U), row = 5 - Math.floor(j / U);
			const cube = {
				x: i - headW / 2 + .5,
				y: 10 * U + j + .5,
				z: k - headD / 2 + .5,
				col: 0
			};
			if (!inHead(i, j, k + 1)) {
				cube.col = colour(px, row, "front");
				cube.shut = colour(px, row, "front", true);
			} else if (k < headD / 2) cube.col = colour(5 - px, row, "back");
			else cube.col = colour(px < 3 ? 0 : 5, row, "front");
			headCubes.push(cube);
		}
		if (look.hat?.kind === "crown" && !look.frame) {
			const brim = darker(colourInt(look.hat.colour), .82), j = headH - 2 * U;
			for (let i = U; i < headW - U; i++) for (let b = 0; b < Math.max(1, bevel); b++) headCubes.push({
				x: i - headW / 2 + .5,
				y: 10 * U + j + .5,
				z: headD / 2 + b + .5,
				col: brim
			});
		}
		if (look.long && !look.frame) {
			const hair = colourInt(look.hair);
			for (let i = U; i < headW - U; i++) for (let j = 1; j <= 2 * U; j++) for (let k = 0; k < Math.max(1, bevel); k++) headCubes.push({
				x: i - headW / 2 + .5,
				y: 10 * U - j + .5,
				z: -headD / 2 + k + .5 + bevel,
				col: hair
			});
		}
		const torsoCubes = [], torsoD = 3 * U, armD = Math.max(1, Math.round(1.5 * U));
		for (let px = 1; px <= 4; px++) for (let row = 6; row <= 10; row++) for (let a = 0; a < U; a++) for (let b = 0; b < U; b++) for (let k = 0; k < torsoD; k++) {
			const front = k >= torsoD / 2, col = px === 4 ? 3 : px;
			torsoCubes.push({
				x: xOf(px, a),
				y: yOf(row, b),
				z: k - torsoD / 2 + .5,
				col: front ? colour(col, row, "front") : colour(col === 1 ? 2 : col, row, "back")
			});
		}
		const armRows = 5, legRows = 5;
		const armLen = armRows * U, legLen = legRows * U, fore = Math.floor(armLen / 2), shin = Math.floor(legLen / 2);
		const armTop = 10 * U, legTop = legLen;
		const limbs = {
			armL: [],
			foreL: [],
			armR: [],
			foreR: [],
			legL: [],
			shinL: [],
			legR: [],
			shinR: []
		};
		for (const [side, px] of [["L", 0], ["R", 5]]) for (let row = 6; row <= 10; row++) for (let a = 0; a < U; a++) for (let b = 0; b < U; b++) for (let k = 0; k < armD; k++) {
			const y = yOf(row, b);
			limbs[(y < armTop - armLen + fore ? "fore" : "arm") + side].push({
				x: xOf(px, a),
				y,
				z: k - armD / 2 + .5,
				col: colour(px, row, "front")
			});
		}
		for (const [side, cols] of [["L", [1, 2]], ["R", [3, 4]]]) for (const px of cols) for (let row = 11; row < 16; row++) for (let a = 0; a < U; a++) for (let b = 0; b < U; b++) {
			const y = yOf(row, b), col = colour(px === 1 || px === 4 ? px : px === 2 ? 1 : 4, row, "front");
			for (let k = 0; k < 2 * U; k++) limbs[(y < shin ? "shin" : "leg") + side].push({
				x: xOf(px, a),
				y,
				z: k - U + .5,
				col
			});
			if (row === 15) for (let k = 0; k < Math.max(1, bevel); k++) limbs["shin" + side].push({
				x: xOf(px, a),
				y,
				z: U + k + .5,
				col
			});
		}
		const shoulderX = 2.5 * U, hipX = U;
		return {
			parts: [
				makePart("torso", -1, [
					0,
					legTop,
					0
				], torsoCubes, eyes),
				makePart("head", 0, [
					0,
					armTop,
					0
				], headCubes, eyes),
				makePart("armL", 0, [
					shoulderX,
					armTop - U / 2,
					0
				], limbs.armL, eyes),
				makePart("foreL", 2, [
					shoulderX,
					armTop - armLen + fore,
					0
				], limbs.foreL, eyes),
				makePart("armR", 0, [
					-shoulderX,
					armTop - U / 2,
					0
				], limbs.armR, eyes),
				makePart("foreR", 4, [
					-shoulderX,
					armTop - armLen + fore,
					0
				], limbs.foreR, eyes),
				makePart("legL", -1, [
					hipX,
					legTop,
					0
				], limbs.legL, eyes),
				makePart("shinL", 6, [
					hipX,
					shin,
					0
				], limbs.shinL, eyes),
				makePart("legR", -1, [
					-hipX,
					legTop,
					0
				], limbs.legR, eyes),
				makePart("shinR", 8, [
					-hipX,
					shin,
					0
				], limbs.shinR, eyes)
			],
			detail: U,
			height: 16 * U,
			limb: {
				thigh: legLen - shin,
				shin,
				arm: armLen - fore - U / 2,
				fore
			},
			eyes
		};
	}
	/** Shut or open the eyes (a blink): the only thing about a body that changes. */
	function setBlink(body, shut) {
		for (const e of body.eyes) body.parts[e.part].col[e.i] = shut ? e.shut : e.open;
	}
	/** How many voxels a body has, and how many of them show. */
	function voxelCount(body) {
		let all = 0, surface = 0;
		for (const p of body.parts) {
			all += p.n;
			for (let i = 0; i < p.n; i++) surface += p.surf[i];
		}
		return {
			all,
			surface
		};
	}
	// src/voxel/pose.ts
	/**
	* How a voxel doll moves: joints that turn by any angle, so nothing steps. `voxelJointsAt` says what a doll is doing
	* at a moment as a pure function of its seed, the clock and the same cue the pixel doll takes (standing, walking, at
	* work); `poseOf` turns the joints into a rotation and a place for each part of a body. A host that changes what a
	* doll does can ease from one set of joints to the next with `mixJoints`.
	*
	* Angles are in radians. A swing is forwards, a bend is the elbow or knee closing, `out` lifts a limb to the side.
	*/
	function restJoints() {
		const limb = () => ({
			swing: 0,
			out: 0,
			bend: 0
		});
		return {
			x: 0,
			y: 0,
			z: 0,
			lean: 0,
			twist: 0,
			tip: 0,
			headYaw: 0,
			headPitch: 0,
			breath: 0,
			armL: limb(),
			armR: limb(),
			legL: limb(),
			legR: limb(),
			blink: false,
			flash: false
		};
	}
	var LIMBS = [
		"armL",
		"armR",
		"legL",
		"legR"
	];
	var NUMBERS = [
		"x",
		"y",
		"z",
		"lean",
		"twist",
		"tip",
		"headYaw",
		"headPitch",
		"breath"
	];
	/** Joints part of the way from a to b (k from 0 to 1). The blink and the flash are b's. */
	function mixJoints(a, b, k) {
		const u = k <= 0 ? 0 : k >= 1 ? 1 : k, out = restJoints();
		for (const key of NUMBERS) out[key] = a[key] + (b[key] - a[key]) * u;
		for (const key of LIMBS) out[key] = {
			swing: a[key].swing + (b[key].swing - a[key].swing) * u,
			out: a[key].out + (b[key].out - a[key].out) * u,
			bend: a[key].bend + (b[key].bend - a[key].bend) * u
		};
		out.blink = b.blink;
		out.flash = b.flash;
		return out;
	}
	/** A small seeded hash in 0..1. */
	function noise(seed, n) {
		let h = Math.imul((seed | 0) ^ 739982445, 695872825) ^ Math.imul(n | 0, 1759714724);
		h = Math.imul(h ^ h >>> 15, 2246822507);
		h = Math.imul(h ^ h >>> 13, 3266489909);
		return ((h ^ h >>> 16) >>> 0) / 4294967296;
	}
	var TAU = Math.PI * 2;
	var smooth = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
	/** How long a doll looks one way before it may look another. */
	var LOOK_MS = 3100;
	/** A breath in and out. */
	var VOXEL_BREATH_MS = 3400;
	/** Where a standing doll is looking in slot n: mostly ahead, now and then to a side. */
	function lookOf(seed, n) {
		return noise(seed, 1e3 + n) < .45 ? 0 : (noise(seed, 2e3 + n) - .5) * 1.5;
	}
	/** Half a leg (a thigh, or a shin with its boot), and how far ahead of the hip a foot comes down, in doll pixels. */
	var HALF_LEG = 2.5;
	var REACH = 2.75;
	/** The share of a stride each foot is on the ground: half of it walking (one foot always down), a third running (both off between steps). */
	var dutyOf = (run) => .5 - .16 * run;
	/**
	* The ground one whole stride (two steps) covers, in doll pixels: 11 at a walk, about 16 at a run (run: 0 to 1).
	* Move a doll by this much a stride and its planted foot stays where it came down.
	*/
	function voxelStride(run = 0) {
		return 2 * REACH / dutyOf(run <= 0 ? 0 : run >= 1 ? 1 : run);
	}
	/** A leg bent so its sole is `fz` ahead of the hip and `fy` off the ground, the hip `hip` above it. */
	function plant(l, fz, fy, hip) {
		const down = hip - fy, half = Math.acos(Math.min(HALF_LEG * 1.995, Math.hypot(fz, down)) / (2 * HALF_LEG));
		l.swing = Math.atan2(fz, down) + half;
		l.bend = 2 * half;
	}
	/**
	* The legs and arms of a walk or a run at this point of the stride (turn: one stride is TAU; the left foot comes down
	* at 0, the right at half way). A foot on the ground goes back under the hip exactly as fast as the body goes on, so
	* it does not slide; coming through it leaves and meets the ground at the ground's own speed. The body is lowest as a
	* foot lands in a walk, and as it bears the weight in a run.
	*/
	function stride(j, turn, armsToo, run) {
		const at = (turn / TAU % 1 + 1) % 1, duty = dutyOf(run), step = at * 2 % 1;
		const walkHip = 4.12 + .6 * (1 - run) * (1 - run) * Math.sin(Math.PI * step) ** 2, hip = walkHip + (3.98 - .24 * Math.cos(TAU * (step - duty)) - walkHip) * run;
		const leg = (l, p) => {
			if (p < duty) {
				plant(l, REACH * (1 - 2 * p / duty), 0, hip);
				return;
			}
			const v = (p - duty) / (1 - duty), m = -2 * REACH * (1 - duty) / duty, v2 = v * v, v3 = v2 * v;
			plant(l, -2.75 * (2 * v3 - 3 * v2 + 1) + m * (v3 - 2 * v2 + v) + REACH * (3 * v2 - 2 * v3) + m * (v3 - v2), (1.15 + .95 * run) * Math.sin(Math.PI * v) ** 2, hip);
		};
		leg(j.legL, at);
		leg(j.legR, (at + .5) % 1);
		const c = Math.cos(turn);
		j.y = hip - 2 * HALF_LEG;
		j.twist = (.12 + .08 * run) * c;
		j.lean += .05 + .16 * run;
		if (armsToo) {
			const A = .5 + .35 * run, B = .25 + .95 * run;
			j.armL.swing = -A * c;
			j.armR.swing = A * c;
			j.armL.bend = B + .2 * Math.max(0, -c);
			j.armR.bend = B + .2 * Math.max(0, c);
			j.armL.out = .05;
			j.armR.out = .05;
		}
	}
	/** What a voxel doll's joints are doing at a moment: a pure function of its seed, the clock and the cue. */
	function voxelJointsAt(seed, now, cue = {}) {
		const j = restJoints(), calm = !!cue.calm;
		const run = Math.max(0, Math.min(1, cue.run ?? 0)), turn = (cue.strides ?? (cue.walked ?? 0) / voxelStride(run)) * TAU;
		const ph = noise(seed, -7) * TAU, t = calm ? 0 : now / 1e3;
		const beat = calm ? 0 : now / 260 + noise(seed, -2) * 4;
		const side = (cue.dirX ?? 0) < -.3 ? -1 : 1;
		if (cue.work === "climb") {
			const a = cue.moving ? (cue.walked ?? 0) / STRIDE_CELLS * Math.PI : 0, s = Math.sin(a);
			j.armL.swing = 2.35 + .45 * s;
			j.armR.swing = 2.35 - .45 * s;
			j.armL.bend = .35 - .2 * s;
			j.armR.bend = .35 + .2 * s;
			j.legL.swing = .95 * Math.max(0, -s);
			j.legL.bend = 1.35 * Math.max(0, -s);
			j.legR.swing = .95 * Math.max(0, s);
			j.legR.bend = 1.35 * Math.max(0, s);
			j.headPitch = -.3;
			j.lean = .05;
		} else if (cue.work === "weld") {
			const near = side > 0 ? j.armR : j.armL, far = side > 0 ? j.armL : j.armR, pass = Math.sin(beat * .9);
			near.swing = 1.2 + .07 * pass + .012 * Math.sin(beat * 7.3);
			near.bend = .45 - .08 * pass;
			near.out = .05;
			far.swing = .85 + .03 * Math.sin(beat * .5);
			far.bend = .95;
			far.out = -.25;
			j.lean = .1 + .02 * Math.sin(beat * .37);
			j.headPitch = .2;
			j.twist = .1 * side + .03 * Math.sin(beat * .21);
			j.legL.out = .07;
			j.legR.out = .07;
		} else if (cue.work === "carry") {
			if (cue.moving) stride(j, turn, false, run);
			j.armL.swing = .55;
			j.armR.swing = .55;
			j.armL.bend = 1.05;
			j.armR.bend = 1.05;
			j.armL.out = -.1;
			j.armR.out = -.1;
			j.lean -= .1;
		} else if (cue.work === "kneel") {
			const front = side > 0 ? j.legL : j.legR, rear = side > 0 ? j.legR : j.legL, w = Math.sin(beat * .8);
			j.y = -1.5;
			front.swing = 1.16;
			front.bend = 1.16;
			rear.swing = 0;
			rear.bend = Math.PI / 2;
			j.armL.swing = .75 + .1 * w;
			j.armR.swing = .75 - .1 * w;
			j.armL.bend = .55 - .12 * w;
			j.armR.bend = .55 + .12 * w;
			j.lean = .15 + .03 * Math.sin(beat * .4);
			j.headPitch = .25;
		} else if (cue.work === "reach") {
			const slot = Math.floor(beat / 16), into = smooth((beat - slot * 16) / 5), nowR = slot % 2 === 0;
			const up = (on, l) => {
				l.swing = on * (2.95 + .06 * Math.sin(beat * 1.1));
				l.bend = .12 * on;
				l.out = .04;
			};
			up(nowR ? into : 1 - into, j.armR);
			up(nowR ? 1 - into : into, j.armL);
			j.headPitch = -.2;
			j.lean = -.04;
			j.y = .12 * Math.max(0, Math.sin(beat * 1.1));
		} else if (cue.moving) stride(j, turn, true, run);
		else {
			const w = calm ? 0 : Math.sin(t / 7.3 * TAU + ph);
			j.x = .22 * w;
			j.tip = -.025 * w;
			j.legL.out = -.045 * w;
			j.legR.out = -.045 * w;
			j.armL.swing = calm ? 0 : .05 * Math.sin(t * .83 + ph);
			j.armR.swing = calm ? 0 : .05 * Math.sin(t * .71 + ph * 1.7);
			j.armL.bend = .12;
			j.armR.bend = .12;
			j.armL.out = .04;
			j.armR.out = .04;
			if (!calm) {
				const at = now + noise(seed, -3) * LOOK_MS, n = Math.floor(at / LOOK_MS), k = smooth((at - n * LOOK_MS) / 650);
				j.headYaw = lookOf(seed, n - 1) + (lookOf(seed, n) - lookOf(seed, n - 1)) * k;
				j.headPitch = .04 * Math.sin(t * .5 + ph);
			}
		}
		if (!calm) {
			const b = Math.sin(now / VOXEL_BREATH_MS * TAU + ph);
			j.breath = .09 * (b + 1);
			j.armL.out += .012 * (b + 1);
			j.armR.out += .012 * (b + 1);
		}
		if (!calm && blinkingAt(seed, now) || cue.blinkAt != null && now >= cue.blinkAt && now < cue.blinkAt + 130) j.blink = true;
		if (cue.hitAt != null && now >= cue.hitAt) {
			const k = Math.max(0, 1 - (now - cue.hitAt) / 260), angle = cue.hitAngle ?? 0;
			j.lean -= .35 * k * Math.cos(angle);
			j.z -= .5 * k;
			j.flash = now - cue.hitAt < 70;
		}
		if (cue.shotAt != null && now >= cue.shotAt) j.z -= .4 * Math.max(0, 1 - (now - cue.shotAt) / 140);
		return j;
	}
	var mul = (a, b) => [
		a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
		a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
		a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
		a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
		a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
		a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
		a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
		a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
		a[6] * b[2] + a[7] * b[5] + a[8] * b[8]
	];
	/** About x: a limb that hangs down swings forwards for a positive angle. */
	var rotX = (a) => {
		const c = Math.cos(a), s = Math.sin(a);
		return [
			1,
			0,
			0,
			0,
			c,
			s,
			0,
			-s,
			c
		];
	};
	/** About y: the front turns towards +x for a positive angle. */
	var rotY = (a) => {
		const c = Math.cos(a), s = Math.sin(a);
		return [
			c,
			0,
			s,
			0,
			1,
			0,
			-s,
			0,
			c
		];
	};
	/** About z: a limb that hangs down lifts towards +x for a positive angle. */
	var rotZ = (a) => {
		const c = Math.cos(a), s = Math.sin(a);
		return [
			c,
			-s,
			0,
			s,
			c,
			0,
			0,
			0,
			1
		];
	};
	var turnV = (m, v) => [
		m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
		m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
		m[6] * v[0] + m[7] * v[1] + m[8] * v[2]
	];
	var add = (a, b) => [
		a[0] + b[0],
		a[1] + b[1],
		a[2] + b[2]
	];
	var sub = (a, b) => [
		a[0] - b[0],
		a[1] - b[1],
		a[2] - b[2]
	];
	/** A body in these joints: the transform of each part. */
	function poseOf(body, j) {
		const U = body.detail, parts = body.parts, P = [];
		const at = (i) => parts[i].pivot;
		const root = [
			j.x * U,
			j.y * U,
			j.z * U
		];
		const T = mul(mul(rotY(j.twist), rotX(-j.lean)), rotZ(j.tip)), tT = add(at(0), root);
		P[0] = {
			R: T,
			t: tT
		};
		const lift = [
			0,
			j.breath * U,
			0
		];
		P[1] = {
			R: mul(T, mul(rotY(j.headYaw), rotX(-j.headPitch))),
			t: add(add(tT, turnV(T, sub(at(1), at(0)))), lift)
		};
		const arm = (upper, lower, l, sideSign) => {
			const R = mul(T, mul(rotZ(sideSign * l.out), rotX(l.swing))), t = add(add(tT, turnV(T, sub(at(upper), at(0)))), lift);
			P[upper] = {
				R,
				t
			};
			P[lower] = {
				R: mul(R, rotX(l.bend)),
				t: add(t, turnV(R, sub(at(lower), at(upper))))
			};
		};
		arm(2, 3, j.armL, 1);
		arm(4, 5, j.armR, -1);
		const leg = (upper, lower, l) => {
			const R = mul(rotZ(l.out), rotX(l.swing)), t = add(at(upper), root);
			P[upper] = {
				R,
				t
			};
			P[lower] = {
				R: mul(R, rotX(-l.bend)),
				t: add(t, turnV(R, sub(at(lower), at(upper))))
			};
		};
		leg(6, 7, j.legL);
		leg(8, 9, j.legR);
		return {
			P,
			blink: j.blink,
			flash: j.flash
		};
	}
	/** A body's pose at a moment (voxelJointsAt, then poseOf). */
	function voxelPoseAt(body, seed, now, cue = {}) {
		return poseOf(body, voxelJointsAt(seed, now, cue));
	}
	/** A point of a part (measured from its joint, in voxels) in the body's space in this pose. */
	function voxelPoint(pose, part, x, y, z) {
		const q = pose.P[part];
		return add(turnV(q.R, [
			x,
			y,
			z
		]), q.t);
	}
	/** Where a hand is in this pose (the end of a forearm): for something held, or the work it is at. */
	function handOf(body, pose, hand) {
		return voxelPoint(pose, hand === "L" ? 3 : 5, 0, -body.limb.fore, 0);
	}
	// src/voxel/sprite.ts
	var LIGHT = (() => {
		const v = [
			-.45,
			.75,
			.5
		], l = Math.hypot(v[0], v[1], v[2]);
		return [
			v[0] / l,
			v[1] / l,
			v[2] / l
		];
	})();
	/** The pixels of a body in a pose. */
	function voxelSprite(body, pose, options = {}) {
		const yaw = options.yaw ?? Math.PI / 2, k = options.scale ?? 1, steps = options.steps ?? 4;
		const cs = Math.cos(yaw), sn = Math.sin(yaw), ce = Math.cos(options.tilt ?? 0), se = Math.sin(options.tilt ?? 0);
		const splat = k < 2 ? 1 : Math.ceil(k * 1.3);
		const pts = [];
		let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
		for (const p of body.parts) {
			const q = pose.P[p.index];
			if (!q) continue;
			const R = q.R, t = q.t;
			for (let i = 0; i < p.n; i++) {
				if (!p.alive[i] || !p.surf[i]) continue;
				const vx = p.x[i], vy = p.y[i], vz = p.z[i];
				const mx = R[0] * vx + R[1] * vy + R[2] * vz + t[0], my = R[3] * vx + R[4] * vy + R[5] * vz + t[1], mz = R[6] * vx + R[7] * vy + R[8] * vz + t[2];
				const sx = mz * cs - mx * sn, flat = mx * cs + mz * sn, depth = flat * ce + my * se;
				const px = Math.round(sx * k - splat / 2), py = Math.round(-(my * ce - flat * se) * k - splat / 2);
				const a = p.nrm[i * 3] / 100, b = p.nrm[i * 3 + 1] / 100, c = p.nrm[i * 3 + 2] / 100;
				const nx = R[0] * a + R[1] * b + R[2] * c, ny = R[3] * a + R[4] * b + R[5] * c, nz = R[6] * a + R[7] * b + R[8] * c;
				const nf = nx * cs + nz * sn, lit = (nz * cs - nx * sn) * LIGHT[0] + (ny * ce - nf * se) * LIGHT[1] + (nf * ce + ny * se) * LIGHT[2];
				pts.push(px, py, depth, p.col[i], lit);
				if (px < x0) x0 = px;
				if (py < y0) y0 = py;
				if (px + splat - 1 > x1) x1 = px + splat - 1;
				if (py + splat - 1 > y1) y1 = py + splat - 1;
			}
		}
		if (!pts.length) return {
			w: 1,
			h: 1,
			data: /* @__PURE__ */ new Uint8ClampedArray(4),
			ox: 0,
			oy: 0
		};
		const pad = options.outline === null ? 0 : 1, w = x1 - x0 + 1 + 2 * pad, h = y1 - y0 + 1 + 2 * pad;
		const data = new Uint8ClampedArray(w * h * 4), zb = new Float32Array(w * h).fill(-1e9);
		for (let n = 0; n < pts.length; n += 5) {
			const col = pts[n + 3], d = pts[n + 2];
			let lit = .74 + .48 * Math.max(-.5, pts[n + 4]);
			if (steps) lit = Math.round(lit * steps) / steps;
			const r = pose.flash ? 255 : Math.min(255, (col >> 16 & 255) * lit), g = pose.flash ? 255 : Math.min(255, (col >> 8 & 255) * lit), b = pose.flash ? 255 : Math.min(255, (col & 255) * lit);
			for (let yy = 0; yy < splat; yy++) for (let xx = 0; xx < splat; xx++) {
				const o = (pts[n + 1] - y0 + pad + yy) * w + pts[n] - x0 + pad + xx;
				if (d <= zb[o]) continue;
				zb[o] = d;
				data[o * 4] = r;
				data[o * 4 + 1] = g;
				data[o * 4 + 2] = b;
				data[o * 4 + 3] = 255;
			}
		}
		for (let pass = 0; pass < 2; pass++) {
			const A = data.slice();
			for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
				const o = y * w + x;
				if (A[o * 4 + 3]) continue;
				const lr = A[(o - 1) * 4 + 3] && A[(o + 1) * 4 + 3], ud = A[(o - w) * 4 + 3] && A[(o + w) * 4 + 3];
				if (!lr && !ud) continue;
				const q = lr ? zb[o - 1] > zb[o + 1] ? o - 1 : o + 1 : zb[o - w] > zb[o + w] ? o - w : o + w;
				for (let c = 0; c < 4; c++) data[o * 4 + c] = A[q * 4 + c];
				zb[o] = zb[q];
			}
		}
		if (pad) {
			const oc = options.outline ?? [
				14,
				14,
				18
			], A = data.slice();
			for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
				const o = y * w + x;
				if (A[o * 4 + 3]) continue;
				if (x > 0 && A[(o - 1) * 4 + 3] || x < w - 1 && A[(o + 1) * 4 + 3] || y > 0 && A[(o - w) * 4 + 3] || y < h - 1 && A[(o + w) * 4 + 3]) {
					data[o * 4] = oc[0];
					data[o * 4 + 1] = oc[1];
					data[o * 4 + 2] = oc[2];
					data[o * 4 + 3] = 255;
				}
			}
		}
		return {
			w,
			h,
			data,
			ox: -x0 + pad,
			oy: -y0 + pad
		};
	}
	/** Draw a sprite onto a canvas with the middle of its soles at x, y, each sprite pixel `zoom` canvas pixels. */
	function drawVoxelSprite(ctx, sprite, x, y, zoom = 1) {
		const s = Math.max(1, Math.round(zoom)), d = sprite.data;
		let last = -1;
		for (let py = 0; py < sprite.h; py++) for (let px = 0; px < sprite.w; px++) {
			const o = (py * sprite.w + px) * 4;
			if (!d[o + 3]) continue;
			const c = d[o] << 16 | d[o + 1] << 8 | d[o + 2];
			if (c !== last) {
				ctx.fillStyle = "#" + c.toString(16).padStart(6, "0");
				last = c;
			}
			ctx.fillRect(x + (px - sprite.ox) * s, y + (py - sprite.oy) * s, s, s);
		}
	}
	/** A sprite on a canvas of its own. */
	function voxelCanvas(sprite, zoom = 1) {
		const s = Math.max(1, Math.round(zoom)), canvas = document.createElement("canvas");
		canvas.width = sprite.w * s;
		canvas.height = sprite.h * s;
		drawVoxelSprite(canvas.getContext("2d"), sprite, sprite.ox * s, sprite.oy * s, s);
		return canvas;
	}
	// src/voxel/index.ts
	var voxel_exports = /* @__PURE__ */ __exportAll({
		LOOK_MS: () => LOOK_MS,
		VOXEL_BREATH_MS: () => VOXEL_BREATH_MS,
		VOXEL_PARTS: () => VOXEL_PARTS,
		colourInt: () => colourInt,
		drawVoxelSprite: () => drawVoxelSprite,
		handOf: () => handOf,
		mixJoints: () => mixJoints,
		poseOf: () => poseOf,
		restJoints: () => restJoints,
		setBlink: () => setBlink,
		voxelBody: () => voxelBody,
		voxelCanvas: () => voxelCanvas,
		voxelCount: () => voxelCount,
		voxelJointsAt: () => voxelJointsAt,
		voxelPoint: () => voxelPoint,
		voxelPoseAt: () => voxelPoseAt,
		voxelSprite: () => voxelSprite,
		voxelStride: () => voxelStride
	});
	exports.AIRS = AIRS;
	exports.ALL_GARMENTS = ALL_GARMENTS;
	exports.AnimatedPortraitPlayer = AnimatedPortraitPlayer;
	exports.AvatarWalkerGenerator = AvatarWalkerGenerator;
	exports.BLINK_MS = BLINK_MS;
	exports.BUILTIN_BACKGROUNDS = BUILTIN_BACKGROUNDS;
	exports.CIVILIAN_COLORWAYS = CIVILIAN_COLORWAYS;
	exports.CIVILIAN_GARMENTS = CIVILIAN_GARMENTS;
	exports.COCKPITS = COCKPITS;
	exports.COCKPIT_PAINT = COCKPIT_PAINT;
	exports.COLORWAYS = COLORWAYS;
	exports.COLORWAY_KEYS = COLORWAY_KEYS;
	exports.CREED_MARKS = CREED_MARKS;
	exports.CharacterPortraitGenerator = CharacterPortraitGenerator;
	exports.DEFAULT_ACCESSORY_POOL = DEFAULT_ACCESSORY_POOL;
	exports.DEFAULT_HAT_POOL = DEFAULT_HAT_POOL;
	exports.DEFAULT_LIGHT_DIRECTION = DEFAULT_LIGHT_DIRECTION;
	exports.DRAWABLE_ACCESSORIES = DRAWABLE_ACCESSORIES;
	exports.DRAWABLE_AGES = DRAWABLE_AGES;
	exports.DRAWABLE_EYE_SHAPES = DRAWABLE_EYE_SHAPES;
	exports.DRAWABLE_GARMENTS = DRAWABLE_GARMENTS;
	exports.DRAWABLE_GENDERS = DRAWABLE_GENDERS;
	exports.DRAWABLE_HEADWEAR = DRAWABLE_HEADWEAR;
	exports.DRAWABLE_NOSES = DRAWABLE_NOSES;
	exports.DRAWABLE_SKIN_MARKS = DRAWABLE_SKIN_MARKS;
	Object.defineProperty(exports, "Doll", {
		enumerable: true,
		get: function() {
			return doll_exports;
		}
	});
	Object.defineProperty(exports, "DollWounds", {
		enumerable: true,
		get: function() {
			return hurt_exports;
		}
	});
	exports.EARRING_CHANCE = EARRING_CHANCE;
	exports.EXTRA_SIGNATURES = EXTRA_SIGNATURES;
	exports.EYEWEAR = EYEWEAR;
	exports.EYE_COLOR_OPTIONS = EYE_COLOR_OPTIONS;
	exports.EYE_COLOR_WEIGHTS = EYE_COLOR_WEIGHTS;
	exports.FACE_DAMAGE = FACE_DAMAGE;
	exports.FACE_LENGTHS = FACE_LENGTHS;
	exports.FACE_SHAPE_KEYS = FACE_SHAPE_KEYS;
	exports.FACE_WIDTHS = FACE_WIDTHS;
	exports.FACTIONS = FACTIONS;
	exports.FACTION_ALIAS = FACTION_ALIAS;
	exports.FACTION_ARCHETYPES = FACTION_ARCHETYPES;
	exports.FACTION_INK = FACTION_INK;
	exports.FLINCH_MS = FLINCH_MS;
	exports.GARMENT_FAMILY = GARMENT_FAMILY;
	exports.GENDER_FACIAL_HAIR_POOLS = GENDER_FACIAL_HAIR_POOLS;
	exports.GENDER_HAIR_POOLS = GENDER_HAIR_POOLS;
	exports.GLANCE_MS = GLANCE_MS;
	exports.HAIR_COLOR_OPTIONS = HAIR_COLOR_OPTIONS;
	exports.HAIR_COLOR_WEIGHTS = HAIR_COLOR_WEIGHTS;
	exports.HEADWEAR_CHANCE = HEADWEAR_CHANCE;
	Object.defineProperty(exports, "HeldItem", {
		enumerable: true,
		get: function() {
			return held_exports;
		}
	});
	exports.JOB_APPEARANCE = JOB_APPEARANCE;
	exports.LAYER_PARALLAX_CONFIG = LAYER_PARALLAX_CONFIG;
	exports.LIGHTING_PRESETS = LIGHTING_PRESETS;
	exports.LivingFace = LivingFace;
	exports.LivingFacePool = LivingFacePool;
	exports.MOOD_MS = MOOD_MS;
	exports.MOUSE_HOLD_MS = MOUSE_HOLD_MS;
	exports.MOUTH_SHAPES = MOUTH_SHAPES;
	exports.NOSE_TYPES = NOSE_TYPES;
	exports.NPC_JOBS = NPC_JOBS;
	exports.PLACES = PLACES;
	exports.PORTRAIT_SIZE = PORTRAIT_SIZE;
	exports.PixelBuffer = PixelBuffer;
	Object.defineProperty(exports, "PixelFont", {
		enumerable: true,
		get: function() {
			return font_exports;
		}
	});
	exports.PortraitPalettesData = PortraitPalettesData;
	exports.PortraitStylesData = PortraitStylesData;
	exports.PortraitTemplatesData = PortraitTemplatesData;
	exports.SCAR_CHANCE = SCAR_CHANCE;
	exports.SCENE_BACKGROUNDS = SCENE_BACKGROUNDS;
	exports.SEA_COLORWAYS = SEA_COLORWAYS;
	exports.SEA_CONFIG = SEA_CONFIG;
	exports.SEA_PALETTES = SEA_PALETTES;
	exports.SEA_SCENES = SEA_SCENES;
	exports.SHIP_COCKPITS = SHIP_COCKPITS;
	exports.SHIP_IDS = SHIP_IDS;
	exports.SHIP_TYPES = SHIP_TYPES;
	exports.SKIN_OPTIONS = SKIN_OPTIONS;
	exports.SKIN_TONE_WEIGHTS = SKIN_TONE_WEIGHTS;
	exports.SPACE_CONFIG = SPACE_CONFIG;
	exports.STRIDE_FRAMES = STRIDE_FRAMES;
	exports.SeededRNG = SeededRNG;
	exports.TOUCH_HOLD_MS = TOUCH_HOLD_MS;
	exports.UNIVERSE = UNIVERSE;
	exports.UNIVERSE_SCENES = UNIVERSE_SCENES;
	exports.UNIVERSE_VERSION = VERSION;
	Object.defineProperty(exports, "VoxelDoll", {
		enumerable: true,
		get: function() {
			return voxel_exports;
		}
	});
	exports.WORLDS = WORLDS;
	exports.WORLD_TYPES = WORLD_TYPES;
	exports.WarmQueue = WarmQueue;
	exports.applyGearVisual = applyGearVisual;
	exports.attributeChoices = attributeChoices;
	exports.avatarStats = avatarStats;
	exports.blendColors = blendColors;
	exports.checkAvatarConfig = checkAvatarConfig;
	exports.colorwayLabel = colorwayLabel;
	exports.damageLevelFor = damageLevelFor;
	exports.darkenColor = darkenColor;
	exports.decksIn = decksIn;
	exports.defaultBackgroundFor = defaultBackgroundFor;
	exports.drawableFaceShapes = drawableFaceShapes;
	exports.drawableFacialHair = drawableFacialHair;
	exports.drawableHairStyles = drawableHairStyles;
	exports.dressBustCreed = dressBustCreed;
	exports.dressFactionBackdrop = dressFactionBackdrop;
	exports.dressIconCreed = dressIconCreed;
	exports.dressWalkerCreed = dressWalkerCreed;
	exports.expressionForMood = expressionForMood;
	exports.extendAvatarConfig = extendAvatarConfig;
	exports.extraOf = extraOf;
	exports.eyewearOf = eyewearOf;
	exports.faceDamageMarks = faceDamageMarks;
	exports.factionColorwayKey = factionColorwayKey;
	exports.factionFromColorway = factionFromColorway;
	exports.factionFromSeed = factionFromSeed;
	exports.factionId = factionId;
	exports.factionJewel = factionJewel;
	exports.factionKey = factionKey;
	exports.factionLook = factionLook;
	exports.factionMark = factionMark;
	exports.factionNames = factionNames;
	exports.factionNight = factionNight;
	exports.factionOf = factionOf;
	exports.fill = fill;
	exports.flipWalkerKeepEarringLeft = flipWalkerKeepEarringLeft;
	exports.generatePortraitCanvas = generatePortraitCanvas;
	exports.generatePortraitName = generatePortraitName;
	exports.getAccessoryPalette = getAccessoryPalette;
	exports.getAvatarConfig = getAvatarConfig;
	exports.getClothingPalette = getClothingPalette;
	exports.getEyePalette = getEyePalette;
	exports.getFaceTemplate = getFaceTemplate;
	exports.getFacialHairStyle = getFacialHairStyle;
	exports.getFeaturePlacement = getFeaturePlacement;
	exports.getHairPalette = getHairPalette;
	exports.getHairStyle = getHairStyle;
	exports.getJobPortraitConfig = getJobPortraitConfig;
	exports.getSkinPalette = getSkinPalette;
	exports.hasFaceMark = hasFaceMark;
	exports.hash2 = hash2;
	exports.hex = hex;
	exports.hexToRgb = hexToRgb;
	exports.isFactionArchetype = isFactionArchetype;
	exports.lengthName = lengthName;
	exports.lidOf = lidOf;
	exports.lifeAt = lifeAt;
	exports.lightenColor = lightenColor;
	exports.loadBundledData = loadBundledData;
	exports.mouthAt = mouthAt;
	exports.mouthOpenFor = mouthOpenFor;
	exports.normalizeGarment = normalizeGarment;
	exports.paintBlur = paintBlur;
	exports.paintGradient = paintGradient;
	exports.placesOf = placesOf;
	exports.pointerLook = pointerLook;
	exports.portraitParamsOf = portraitParamsOf;
	exports.regionOf = regionOf;
	exports.resetAvatarConfig = resetAvatarConfig;
	exports.resetAvatarStats = resetAvatarStats;
	exports.resolveIdentity = resolveIdentity;
	exports.rgbToHex = rgbToHex;
	exports.sceneFor = sceneFor;
	exports.seedFromName = seedFromName;
	exports.setAvatarConfig = setAvatarConfig;
	exports.setAvatarPerf = setAvatarPerf;
	exports.shipOf = shipOf;
	exports.signatureFor = signatureFor;
	exports.smoothWalkPoses = smoothWalkPoses;
	exports.stars = stars;
	exports.toStoredIdentity = toStoredIdentity;
	exports.upper = upper;
	exports.vignette = vignette;
	exports.walkerAppearanceOf = walkerAppearanceOf;
	exports.walkerFrameHasEarring = walkerFrameHasEarring;
	exports.whereIs = whereIs;
	exports.widthName = widthName;
	exports.withAccessories = withAccessories;
	exports.worldOf = worldOf;
	return exports;
})({});
