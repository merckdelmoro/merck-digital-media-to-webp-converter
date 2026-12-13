// Shapes shared with the PHP side (includes/class-mdmwc-*.php).

export type Settings = {
	quality: number;
	auto_convert: boolean;
	convert_thumbnails: boolean;
	replace_original: boolean;
	delete_original: boolean;
};

export type Overview = {
	converted: number;
	pending: number;
	missing: number;
	native: number;
	/** Images whose JPG or PNG is still on the server, converted or not. */
	withOriginal: number;
	originalBytes: number;
	webpBytes: number;
};

export type ImageState = 'converted' | 'pending' | 'missing' | 'native';

export type ImageItem = {
	id: number;
	title: string;
	fileName: string;
	webpName: string;
	thumbnail: string | null;
	editUrl: string | null;
	state: ImageState;
	inUse: boolean;
	fileBytes: number;
	originalBytes: number;
	webpBytes: number;
	fileCount: number;
	error: string;
};

export type ImagePage = { images: ImageItem[]; total: number; totalPages: number };
export type ImageView = 'pending' | 'converted';

export type AdminEnv = { version: string; supported: boolean; settings: Settings; uploadUrl: string; donateUrl: string };
