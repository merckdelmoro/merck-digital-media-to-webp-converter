/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	// The require scope
/******/ 	const __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	// getDefaultExport function for compatibility with non-harmony modules
/******/ 	__webpack_require__.n = (module) => {
/******/ 		const getter = module && module.__esModule ?
/******/ 			() => (module['default']) :
/******/ 			() => (module);
/******/ 		__webpack_require__.d(getter, { a: getter });
/******/ 		return getter;
/******/ 	};
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	// define getter/value functions for harmony exports
/******/ 	__webpack_require__.d = (exports, definition) => {
/******/ 		for(var key in definition) {
/******/ 			if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 				Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 			}
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	__webpack_require__.o = (obj, prop) => (Object.hasOwn(obj, prop));
/******/ 	
/************************************************************************/

;// external ["wp","element"]
const external_wp_element_namespaceObject = window["wp"]["element"];
;// external ["wp","i18n"]
const external_wp_i18n_namespaceObject = window["wp"]["i18n"];
;// external ["wp","apiFetch"]
const external_wp_apiFetch_namespaceObject = window["wp"]["apiFetch"];
var external_wp_apiFetch_default = /*#__PURE__*/__webpack_require__.n(external_wp_apiFetch_namespaceObject);
;// ./src/admin/api.ts
// REST client (mmwc/v1, includes/class-mdmwc-rest.php). apiFetch adds WordPress' nonce.


const env = window.mmwcAdmin ?? {
  version: '',
  supported: true,
  uploadUrl: '',
  donateUrl: '',
  settings: {
    quality: 82,
    auto_convert: true,
    convert_thumbnails: true,
    replace_original: false,
    delete_original: false
  }
};

/** An API error. `status` is missing when the server did not send a proper answer. */
class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}
async function call(path, method = 'GET', data) {
  try {
    return await external_wp_apiFetch_default()({
      path: `/mmwc/v1${path}`,
      method,
      ...(data !== undefined && {
        data
      })
    });
  } catch (raw) {
    const body = raw;
    throw new ApiError(body?.message || (0,external_wp_i18n_namespaceObject.__)('The server did not respond. Check your connection and try again.', 'merck-digital-media-to-webp-converter'), body?.data?.status);
  }
}
const api = {
  overview: () => call('/overview'),
  queue: (startOver = false) => call(`/queue${startOver ? '?start_over=1' : ''}`),
  saveSettings: settings => call('/settings', 'POST', settings),
  convert: (id, startOver = false) => call(`/images/${id}/convert`, 'POST', {
    start_over: startOver
  }),
  images: (view, page, search) => call(`/images?${new URLSearchParams({
    view,
    page: String(page),
    per_page: '20',
    search
  })}`)
};
;// ./src/admin/format.ts
// Number formatting, free of WordPress imports so it can be tested on its own.

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];

/** 1536 → "1.5 KB" */
function formatBytes(bytes) {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  return `${value.toLocaleString(undefined, {
    maximumFractionDigits: digits
  })} ${UNITS[unit]}`;
}

/** How much smaller the WebP files are, in whole percent. Negative when they are larger. */
function savedPercent(originalBytes, webpBytes) {
  if (originalBytes <= 0) return 0;
  return Math.round((1 - webpBytes / originalBytes) * 100);
}

/** Progress in whole percent. Reaches 100 only when everything is done. */
function progressPercent(done, total) {
  if (total <= 0) return 0;
  return done >= total ? 100 : Math.floor(done / total * 100);
}
;// external "ReactJSXRuntime"
const external_ReactJSXRuntime_namespaceObject = window["ReactJSXRuntime"];
;// ./src/admin/ui.tsx
// Small building blocks used across the screen.



const ICONS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 9v4.5m0 3v.01M10.3 4.2L2.6 17.5A2 2 0 004.3 20.5h15.4a2 2 0 001.7-3L13.7 4.2a2 2 0 00-3.4 0z',
  info: 'M12 11v5.5M12 7.5v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  image: 'M4 5h16v14H4zM4 16l4.5-4.5L13 16l2.5-2.5L20 18M15.5 9.5v.01',
  search: 'M20 20l-4.5-4.5M17.5 10.75a6.75 6.75 0 11-13.5 0 6.75 6.75 0 0113.5 0z',
  prev: 'M14.5 6l-6 6 6 6',
  next: 'M9.5 6l6 6-6 6',
  heart: 'M12 20s-7.5-4.6-9-9.2C2 7.6 4.2 5 7 5c2.1 0 3.9 1.1 5 3 1.1-1.9 2.9-3 5-3 2.8 0 5 2.6 4 5.8-1.5 4.6-9 9.2-9 9.2z',
  external: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5'
};
function Icon({
  name,
  size = 18
}) {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    focusable: "false",
    children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("path", {
      d: ICONS[name]
    })
  });
}
function Button({
  variant = 'secondary',
  busy = false,
  disabled,
  children,
  ...rest
}) {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("button", {
    type: "button",
    ...rest,
    className: `mmwc-btn is-${variant}`,
    disabled: disabled || busy,
    "aria-busy": busy || undefined,
    children: [busy && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
      className: "mmwc-spinner",
      "aria-hidden": "true"
    }), children]
  });
}
function Notice({
  tone,
  title,
  children,
  action
}) {
  const icon = tone === 'success' ? 'check' : tone === 'info' ? 'info' : 'alert';
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
    className: `mmwc-notice is-${tone}`,
    role: tone === 'error' ? 'alert' : undefined,
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
      name: icon,
      size: 20
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-notice-text",
      children: [title && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("strong", {
        children: title
      }), children && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: children
      })]
    }), action]
  });
}

/** An image's thumbnail, or an icon when it has none. */
function Thumbnail({
  url,
  failed = false
}) {
  if (url) return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("img", {
    className: "mmwc-thumb",
    src: url,
    alt: "",
    loading: "lazy"
  });
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
    className: "mmwc-thumb",
    children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
      name: failed ? 'alert' : 'image'
    })
  });
}

/** "62% smaller", or "12% larger" when WebP did not help. */
function SavedBadge({
  percent
}) {
  const larger = percent < 0;
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
    className: `mmwc-badge ${larger ? 'is-warning' : 'is-good'}`,
    children: larger
    /* translators: %s: number, e.g. 12 */ ? (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('%s%% larger', 'merck-digital-media-to-webp-converter'), String(-percent))
    /* translators: %s: number, e.g. 62 */ : (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('%s%% smaller', 'merck-digital-media-to-webp-converter'), String(percent))
  });
}
/** A labelled on/off setting. */
function Toggle({
  label,
  help,
  checked,
  onChange
}) {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("label", {
    className: "mmwc-toggle",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("span", {
      className: "mmwc-toggle-text",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("strong", {
        children: label
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        children: help
      })]
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("input", {
      type: "checkbox",
      role: "switch",
      checked: checked,
      onChange: event => onChange(event.target.checked)
    })]
  });
}
/** A modal question. The browser's <dialog> handles focus and the Escape key. */
function ConfirmDialog({
  title,
  children,
  confirmLabel,
  confirmVariant = 'danger',
  cancelLabel,
  onConfirm,
  onCancel
}) {
  const ref = (0,external_wp_element_namespaceObject.useRef)(null);
  (0,external_wp_element_namespaceObject.useEffect)(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("dialog", {
    ref: ref,
    className: "mmwc-dialog",
    "aria-labelledby": "mmwc-dialog-title",
    onCancel: event => {
      event.preventDefault();
      onCancel();
    },
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
      id: "mmwc-dialog-title",
      children: title
    }), children, /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-dialog-actions",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        onClick: onCancel,
        children: cancelLabel
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        variant: confirmVariant,
        onClick: onConfirm,
        children: confirmLabel
      })]
    })]
  });
}
;// ./src/admin/ImagesTab.tsx
// The second tab: browse images and convert them one by one.






const SEARCH_DELAY = 350;
function ImagesTab({
  bulkActive,
  revision,
  onConverted
}) {
  const [view, setView] = (0,external_wp_element_namespaceObject.useState)('pending');
  const [page, setPage] = (0,external_wp_element_namespaceObject.useState)(1);
  const [searchText, setSearchText] = (0,external_wp_element_namespaceObject.useState)('');
  const [search, setSearch] = (0,external_wp_element_namespaceObject.useState)('');
  const [data, setData] = (0,external_wp_element_namespaceObject.useState)(null);
  const [loading, setLoading] = (0,external_wp_element_namespaceObject.useState)(true);
  const [error, setError] = (0,external_wp_element_namespaceObject.useState)('');
  const [converting, setConverting] = (0,external_wp_element_namespaceObject.useState)([]);
  const latest = (0,external_wp_element_namespaceObject.useRef)(0);
  (0,external_wp_element_namespaceObject.useEffect)(() => {
    const next = searchText.trim();
    if (next === search) return;
    const timer = window.setTimeout(() => {
      setSearch(next);
      setPage(1);
    }, SEARCH_DELAY);
    return () => window.clearTimeout(timer);
  }, [searchText, search]);
  const load = (0,external_wp_element_namespaceObject.useCallback)(async () => {
    const request = ++latest.current;
    setLoading(true);
    setError('');
    try {
      const result = await api.images(view, page, search);
      if (request !== latest.current) return; // A newer request replaced this one.
      if (result.images.length === 0 && page > 1) {
        // The last page emptied.
        setPage(Math.min(page - 1, Math.max(1, result.totalPages)));
        return;
      }
      setData(result);
    } catch (raw) {
      if (request === latest.current) setError(raw.message);
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [view, page, search]);
  (0,external_wp_element_namespaceObject.useEffect)(() => {
    void load();
  }, [load, revision]);
  const showView = next => {
    if (next === view) return;
    setView(next);
    setPage(1);
    setData(null);
  };
  const changeImage = (id, change) => setData(current => current && {
    ...current,
    images: current.images.map(image => image.id === id ? change(image) : image)
  });
  const convert = async id => {
    setConverting(ids => [...ids, id]);
    try {
      const updated = await api.convert(id);
      changeImage(id, () => updated);
      onConverted();
    } catch (raw) {
      changeImage(id, image => ({
        ...image,
        error: raw.message
      }));
    } finally {
      setConverting(ids => ids.filter(other => other !== id));
    }
  };
  const views = [['pending', (0,external_wp_i18n_namespaceObject.__)('To convert', 'merck-digital-media-to-webp-converter')], ['converted', (0,external_wp_i18n_namespaceObject.__)('Converted', 'merck-digital-media-to-webp-converter')]];
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
    className: "mmwc-card mmwc-images",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-toolbar",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("div", {
        className: "mmwc-segments",
        role: "group",
        "aria-label": (0,external_wp_i18n_namespaceObject.__)('Show images', 'merck-digital-media-to-webp-converter'),
        children: views.map(([key, label]) => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("button", {
          type: "button",
          "aria-pressed": view === key,
          onClick: () => showView(key),
          children: label
        }, key))
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("label", {
        className: "mmwc-search",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
          name: "search",
          size: 16
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
          className: "screen-reader-text",
          children: (0,external_wp_i18n_namespaceObject.__)('Search images', 'merck-digital-media-to-webp-converter')
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("input", {
          type: "search",
          value: searchText,
          placeholder: (0,external_wp_i18n_namespaceObject.__)('Search images', 'merck-digital-media-to-webp-converter'),
          onChange: event => setSearchText(event.target.value)
        })]
      })]
    }), error && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: "error",
      title: (0,external_wp_i18n_namespaceObject.__)('Images could not be loaded', 'merck-digital-media-to-webp-converter'),
      action: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        onClick: () => void load(),
        children: (0,external_wp_i18n_namespaceObject.__)('Try again', 'merck-digital-media-to-webp-converter')
      }),
      children: error
    }), !error && !data && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("div", {
      className: "mmwc-skeleton",
      "aria-busy": "true",
      children: [0, 1, 2, 3, 4].map(row => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("i", {
        style: {
          height: 52
        }
      }, row))
    }), !error && data?.images.length === 0 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-empty",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
        name: "image",
        size: 28
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: emptyText(view, search)
      })]
    }), !error && data && data.images.length > 0 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)(external_ReactJSXRuntime_namespaceObject.Fragment, {
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("ul", {
        className: `mmwc-rows ${loading ? 'is-loading' : ''}`,
        children: data.images.map(image => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(ImageRow, {
          image: image,
          busy: converting.includes(image.id),
          disabled: bulkActive || !env.supported,
          onConvert: () => void convert(image.id)
        }, image.id))
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        className: "mmwc-pager",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
          children: /* translators: %s: number of images */
          (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('%s image', '%s images', data.total, 'merck-digital-media-to-webp-converter'), data.total.toLocaleString())
        }), data.totalPages > 1 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("button", {
            type: "button",
            className: "mmwc-icon-btn",
            disabled: page <= 1 || loading,
            onClick: () => setPage(page - 1),
            "aria-label": (0,external_wp_i18n_namespaceObject.__)('Previous page', 'merck-digital-media-to-webp-converter'),
            children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
              name: "prev"
            })
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
            children: /* translators: 1: current page, 2: number of pages */
            (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('Page %1$d of %2$d', 'merck-digital-media-to-webp-converter'), page, data.totalPages)
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("button", {
            type: "button",
            className: "mmwc-icon-btn",
            disabled: page >= data.totalPages || loading,
            onClick: () => setPage(page + 1),
            "aria-label": (0,external_wp_i18n_namespaceObject.__)('Next page', 'merck-digital-media-to-webp-converter'),
            children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
              name: "next"
            })
          })]
        })]
      })]
    })]
  });
}
function emptyText(view, search) {
  if (search) return (0,external_wp_i18n_namespaceObject.__)('No images match your search.', 'merck-digital-media-to-webp-converter');
  return view === 'pending' ? (0,external_wp_i18n_namespaceObject.__)('Nothing left to convert.', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('Converted images will be listed here.', 'merck-digital-media-to-webp-converter');
}
function ImageRow({
  image,
  busy,
  disabled,
  onConvert
}) {
  const converted = image.state === 'converted';
  const hasSizes = converted && image.originalBytes > 0;
  const name = image.title || image.fileName;
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("li", {
    className: "mmwc-row",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Thumbnail, {
      url: image.thumbnail
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-row-name",
      children: [image.editUrl ? /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("a", {
        href: image.editUrl,
        children: name
      }) : /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("strong", {
        children: name
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        children: converted ? image.webpName : image.fileName
      }), image.error && !converted && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        className: "mmwc-row-error",
        role: "alert",
        children: image.error
      })]
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-row-size",
      children: [hasSizes && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)(external_ReactJSXRuntime_namespaceObject.Fragment, {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
          children: `${formatBytes(image.originalBytes)} → ${formatBytes(image.webpBytes)}`
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("small", {
          children: /* translators: %d: number of files */
          (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('%d file', '%d files', image.fileCount, 'merck-digital-media-to-webp-converter'), image.fileCount)
        })]
      }), !hasSizes && image.fileBytes > 0 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        children: formatBytes(image.fileBytes)
      })]
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-row-action",
      children: [hasSizes && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(SavedBadge, {
        percent: savedPercent(image.originalBytes, image.webpBytes)
      }), converted && !hasSizes && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        className: "mmwc-badge is-good",
        children: (0,external_wp_i18n_namespaceObject.__)('Converted', 'merck-digital-media-to-webp-converter')
      }), image.state === 'missing' && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        className: "mmwc-badge is-warning",
        children: (0,external_wp_i18n_namespaceObject.__)('File missing', 'merck-digital-media-to-webp-converter')
      }), image.state === 'pending' && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        busy: busy,
        disabled: disabled,
        onClick: onConvert
        /* translators: %s: image title */,
        "aria-label": (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('Convert %s', 'merck-digital-media-to-webp-converter'), name),
        children: (0,external_wp_i18n_namespaceObject.__)('Convert', 'merck-digital-media-to-webp-converter')
      })]
    })]
  });
}
;// ./src/admin/runQueue.ts
// Converts images one at a time, so no single request runs long enough to time out.

/** Fatal errors in a row before the run ends. One slow or crashed image should not end it. */
const MAX_FATAL_IN_A_ROW = 3;
async function runQueue(ids, handlers) {
  let fatalInARow = 0;
  for (const id of ids) {
    if (handlers.shouldStop()) return {
      outcome: 'stopped'
    };
    try {
      handlers.onSuccess(id, await handlers.convert(id));
      fatalInARow = 0;
    } catch (raw) {
      const error = raw instanceof Error ? raw : new Error(String(raw));
      handlers.onFailure(id, error);
      fatalInARow = handlers.isFatal(error) ? fatalInARow + 1 : 0;
      if (fatalInARow >= MAX_FATAL_IN_A_ROW) return {
        outcome: 'interrupted',
        error
      };
    }
  }
  return {
    outcome: 'finished'
  };
}
;// ./src/admin/useBulkRun.ts
// The bulk conversion. Lives at the top of the app, so it keeps going when you change tabs.



const IDLE = {
  status: 'idle',
  startOver: false,
  total: 0,
  done: 0,
  failed: 0,
  log: [],
  message: ''
};
const LOG_LIMIT = 100;

/** Statuses that concern one image only. Anything else is likely to hit every image. */
const SINGLE_IMAGE_ERRORS = [404, 422];
const isActive = run => run.status === 'scanning' || run.status === 'running' || run.status === 'stopping';
function useBulkRun(onEnd) {
  const [run, setRun] = (0,external_wp_element_namespaceObject.useState)(IDLE);
  const stopRequested = (0,external_wp_element_namespaceObject.useRef)(false);
  const busy = (0,external_wp_element_namespaceObject.useRef)(false);
  const active = isActive(run);

  // Leaving the page ends the run, so ask first.
  (0,external_wp_element_namespaceObject.useEffect)(() => {
    if (!active) return;
    const warn = event => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
  const start = (0,external_wp_element_namespaceObject.useCallback)(async (startOver = false) => {
    if (busy.current) return;
    busy.current = true;
    stopRequested.current = false;
    setRun({
      ...IDLE,
      status: 'scanning',
      startOver
    });
    const addEntry = entry => setRun(current => ({
      ...current,
      done: current.done + 1,
      failed: current.failed + (entry.error ? 1 : 0),
      log: [entry, ...current.log].slice(0, LOG_LIMIT)
    }));
    try {
      const {
        ids
      } = await api.queue(startOver);
      setRun(current => ({
        ...current,
        status: stopRequested.current ? 'stopping' : 'running',
        total: ids.length
      }));
      const result = await runQueue(ids, {
        convert: id => api.convert(id, startOver),
        onSuccess: (id, image) => addEntry({
          id,
          image
        }),
        onFailure: (id, error) => addEntry({
          id,
          error: error.message
        }),
        shouldStop: () => stopRequested.current,
        isFatal: error => !(error instanceof ApiError) || !SINGLE_IMAGE_ERRORS.includes(error.status ?? 0)
      });
      setRun(current => ({
        ...current,
        status: result.outcome,
        message: result.outcome === 'interrupted' ? result.error.message : ''
      }));
    } catch (error) {
      setRun(current => ({
        ...current,
        status: 'interrupted',
        message: error.message
      }));
    } finally {
      busy.current = false;
      onEnd();
    }
  }, [onEnd]);
  const stop = (0,external_wp_element_namespaceObject.useCallback)(() => {
    stopRequested.current = true;
    setRun(current => isActive(current) ? {
      ...current,
      status: 'stopping'
    } : current);
  }, []);
  return {
    run,
    start,
    stop
  };
}
;// ./src/admin/OverviewTab.tsx
// The first tab: what WebP saves, the bulk conversion, and what is set up.







const number = value => value.toLocaleString();
function OverviewTab(props) {
  const {
    overview,
    error,
    settings,
    run,
    onRetry,
    onOpenSettings
  } = props;
  if (error && !overview) {
    return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: "error",
      title: (0,external_wp_i18n_namespaceObject.__)('Your library could not be loaded', 'merck-digital-media-to-webp-converter'),
      action: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        onClick: onRetry,
        children: (0,external_wp_i18n_namespaceObject.__)('Try again', 'merck-digital-media-to-webp-converter')
      }),
      children: error
    });
  }
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)(external_ReactJSXRuntime_namespaceObject.Fragment, {
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("section", {
      className: "mmwc-card mmwc-hero",
      "aria-busy": !overview,
      children: overview ? /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Hero, {
        ...props,
        overview: overview
      }) : /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(HeroSkeleton, {})
    }), !settings.replace_original && overview && overview.converted > 0 && !isActive(run) && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: "info",
      title: (0,external_wp_i18n_namespaceObject.__)('Visitors still see the original images', 'merck-digital-media-to-webp-converter'),
      action: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        onClick: onOpenSettings,
        children: (0,external_wp_i18n_namespaceObject.__)('Change this', 'merck-digital-media-to-webp-converter')
      }),
      children: (0,external_wp_i18n_namespaceObject.__)('WebP copies are saved next to your originals, but your site does not use them yet.', 'merck-digital-media-to-webp-converter')
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-columns",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        className: "mmwc-primary",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Activity, {
          run: run
        }), env.donateUrl && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(SupportCard, {
          url: env.donateUrl
        })]
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        className: "mmwc-side",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(LibrarySummary, {
          overview: overview
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(SettingsSummary, {
          settings: settings,
          onOpenSettings: onOpenSettings
        })]
      })]
    })]
  });
}
const countImages = overview => overview.converted + overview.pending + overview.missing + overview.native;
function heroText(overview) {
  const {
    converted,
    pending,
    originalBytes,
    webpBytes
  } = overview;
  const percent = savedPercent(originalBytes, webpBytes);
  if (countImages(overview) === 0) {
    return {
      title: (0,external_wp_i18n_namespaceObject.__)('No images to convert yet', 'merck-digital-media-to-webp-converter'),
      text: (0,external_wp_i18n_namespaceObject.__)('Upload a JPG or PNG to your Media Library and it will show up here.', 'merck-digital-media-to-webp-converter')
    };
  }
  const waiting = pending > 0
  /* translators: %s: number of images */ ? (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('%s image is ready to convert.', '%s images are ready to convert.', pending, 'merck-digital-media-to-webp-converter'), number(pending)) : (0,external_wp_i18n_namespaceObject.__)('Every image that can be converted is done.', 'merck-digital-media-to-webp-converter');
  if (converted > 0 && percent > 0) {
    /* translators: %s: number, e.g. 62 */
    const smaller = (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('Your converted images are %s%% smaller than the originals.', 'merck-digital-media-to-webp-converter'), number(percent));
    return {
      /* translators: %s: size, e.g. 38 MB */
      title: (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('%s lighter with WebP', 'merck-digital-media-to-webp-converter'), formatBytes(originalBytes - webpBytes)),
      text: `${smaller} ${waiting}`
    };
  }
  return {
    title: pending > 0 ? (0,external_wp_i18n_namespaceObject.__)('Make your images lighter', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('Your library is up to date', 'merck-digital-media-to-webp-converter'),
    text: waiting
  };
}
function Hero({
  overview,
  settings,
  run,
  onStart,
  onStartOver,
  onStop
}) {
  const [confirming, setConfirming] = (0,external_wp_element_namespaceObject.useState)(false);
  const active = isActive(run);
  const activeText = run.startOver ? (0,external_wp_i18n_namespaceObject.__)('You can stop at any time. Images that were not reached keep their current WebP version.', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('You can stop at any time and continue later.', 'merck-digital-media-to-webp-converter');
  const {
    title,
    text
  } = active ? {
    title: (0,external_wp_i18n_namespaceObject.__)('Converting your images', 'merck-digital-media-to-webp-converter'),
    text: activeText
  } : heroText(overview);
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)(external_ReactJSXRuntime_namespaceObject.Fragment, {
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-hero-main",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
          children: title
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
          children: text
        })]
      }), !active && countImages(overview) === 0 && env.uploadUrl && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("a", {
        className: "mmwc-btn is-primary",
        href: env.uploadUrl,
        children: (0,external_wp_i18n_namespaceObject.__)('Upload images', 'merck-digital-media-to-webp-converter')
      }), !active && (overview.pending > 0 || overview.withOriginal > 0) && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        className: "mmwc-hero-actions",
        children: [overview.withOriginal > overview.pending && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
          onClick: () => setConfirming(true),
          disabled: !env.supported,
          children: (0,external_wp_i18n_namespaceObject.__)('Start over', 'merck-digital-media-to-webp-converter')
        }), overview.pending > 0 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
          variant: "primary",
          onClick: onStart,
          disabled: !env.supported,
          children: /* translators: %s: number of images */
          (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('Convert %s image', 'Convert %s images', overview.pending, 'merck-digital-media-to-webp-converter'), number(overview.pending))
        })]
      }), active && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        onClick: onStop,
        busy: run.status === 'stopping',
        children: run.status === 'stopping' ? (0,external_wp_i18n_namespaceObject.__)('Stopping…', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('Stop', 'merck-digital-media-to-webp-converter')
      })]
    }), active && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Progress, {
      run: run
    }), !active && overview.originalBytes > 0 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(WeightBars, {
      original: overview.originalBytes,
      webp: overview.webpBytes
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(RunResult, {
      run: run
    }), confirming && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)(ConfirmDialog, {
      title: (0,external_wp_i18n_namespaceObject.__)('Convert all images again?', 'merck-digital-media-to-webp-converter'),
      confirmLabel: (0,external_wp_i18n_namespaceObject.__)('Start over', 'merck-digital-media-to-webp-converter'),
      confirmVariant: settings.delete_original ? 'danger' : 'primary',
      cancelLabel: (0,external_wp_i18n_namespaceObject.__)('Cancel', 'merck-digital-media-to-webp-converter'),
      onConfirm: () => {
        setConfirming(false);
        onStartOver();
      },
      onCancel: () => setConfirming(false),
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: /* translators: 1: number of images, 2: quality from 1 to 100 */
        (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('%1$s image will be converted from its original JPG or PNG at quality %2$d, even if it was converted before.', '%1$s images will be converted from their original JPG or PNG at quality %2$d, including those converted before.', overview.withOriginal, 'merck-digital-media-to-webp-converter'), number(overview.withOriginal), settings.quality)
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: (0,external_wp_i18n_namespaceObject.__)('Images whose original is no longer on the server are skipped and keep their WebP version.', 'merck-digital-media-to-webp-converter')
      }), settings.delete_original && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: (0,external_wp_i18n_namespaceObject.__)('Your settings delete the full-size originals after converting. This cannot be undone, and those images cannot be converted again.', 'merck-digital-media-to-webp-converter')
      })]
    })]
  });
}

/** Both bars share one scale, so the gap after the WebP bar is what was saved. */
function WeightBars({
  original,
  webp
}) {
  const largest = Math.max(original, webp);
  const rows = [{
    key: 'original',
    label: (0,external_wp_i18n_namespaceObject.__)('Originals', 'merck-digital-media-to-webp-converter'),
    bytes: original
  }, {
    key: 'webp',
    label: (0,external_wp_i18n_namespaceObject.__)('WebP', 'merck-digital-media-to-webp-converter'),
    bytes: webp
  }];
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dl", {
    className: "mmwc-bars",
    children: rows.map(row => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: `mmwc-bar is-${row.key}`,
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dt", {
        children: row.label
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("dd", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
          className: "mmwc-bar-track",
          children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
            style: {
              width: `${row.bytes / largest * 100}%`
            }
          })
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
          className: "mmwc-bar-value",
          children: formatBytes(row.bytes)
        })]
      })]
    }, row.key))
  });
}
function Progress({
  run
}) {
  const percent = progressPercent(run.done, run.total);
  const scanning = run.total === 0;
  const label = scanning ? (0,external_wp_i18n_namespaceObject.__)('Looking through your library…', 'merck-digital-media-to-webp-converter')
  /* translators: 1: images done, 2: images in total */ : (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('%1$s of %2$s images', 'merck-digital-media-to-webp-converter'), number(run.done), number(run.total));
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("div", {
      className: `mmwc-progress-track ${scanning ? 'is-scanning' : ''}`,
      role: "progressbar",
      "aria-label": (0,external_wp_i18n_namespaceObject.__)('Conversion progress', 'merck-digital-media-to-webp-converter'),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": scanning ? undefined : percent,
      "aria-valuetext": label,
      children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        style: {
          width: scanning ? undefined : `${percent}%`
        }
      })
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-progress-text",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        children: label
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        children: (0,external_wp_i18n_namespaceObject.__)('Keep this page open until it finishes.', 'merck-digital-media-to-webp-converter')
      })]
    })]
  });
}
function RunResult({
  run
}) {
  if (run.status === 'interrupted') {
    return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: "error",
      title: (0,external_wp_i18n_namespaceObject.__)('The conversion was interrupted', 'merck-digital-media-to-webp-converter'),
      children: `${run.message} ${(0,external_wp_i18n_namespaceObject.__)('Images already converted are safe.', 'merck-digital-media-to-webp-converter')}`
    });
  }
  if (run.status !== 'finished' && run.status !== 'stopped') return null;
  const converted = run.done - run.failed;
  /* translators: %s: number of images */
  let summary = (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('%s image converted.', '%s images converted.', converted, 'merck-digital-media-to-webp-converter'), number(converted));
  if (run.failed > 0) {
    /* translators: %s: number of images */
    summary += ` ${(0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject._n)('%s image failed. The reason is listed below.', '%s images failed. The reasons are listed below.', run.failed, 'merck-digital-media-to-webp-converter'), number(run.failed))}`;
  }
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("div", {
    role: "status",
    children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: run.failed > 0 ? 'warning' : 'success',
      title: run.status === 'stopped' ? (0,external_wp_i18n_namespaceObject.__)('Conversion stopped', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('Conversion finished', 'merck-digital-media-to-webp-converter'),
      children: summary
    })
  });
}
function Activity({
  run
}) {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
    className: "mmwc-card",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
      children: (0,external_wp_i18n_namespaceObject.__)('Activity', 'merck-digital-media-to-webp-converter')
    }), run.log.length === 0 ? /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-empty",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
        name: "image",
        size: 28
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: isActive(run) ? (0,external_wp_i18n_namespaceObject.__)('Converted images will appear here.', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('Start a conversion to see each image as it is processed.', 'merck-digital-media-to-webp-converter')
      })]
    }) : /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("ul", {
      className: "mmwc-log",
      children: run.log.map(({
        id,
        image,
        error
      }) => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("li", {
        className: error ? 'is-error' : '',
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Thumbnail, {
          url: image?.thumbnail,
          failed: !!error
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-log-text",
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("strong", {
            children: /* translators: %d: attachment ID */
            image?.title || (0,external_wp_i18n_namespaceObject.sprintf)((0,external_wp_i18n_namespaceObject.__)('Image #%d', 'merck-digital-media-to-webp-converter'), id)
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
            children: error ?? image?.webpName
          })]
        }), image && image.originalBytes > 0 && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(SavedBadge, {
          percent: savedPercent(image.originalBytes, image.webpBytes)
        })]
      }, id))
    })]
  });
}
function SupportCard({
  url
}) {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
    className: "mmwc-card mmwc-support",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
      className: "mmwc-support-icon",
      children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
        name: "heart",
        size: 22
      })
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-support-text",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
        children: (0,external_wp_i18n_namespaceObject.__)('Support this plugin', 'merck-digital-media-to-webp-converter')
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: (0,external_wp_i18n_namespaceObject.__)('Media to WebP Converter is free. A donation helps keep it updated.', 'merck-digital-media-to-webp-converter')
      })]
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("a", {
      className: "mmwc-btn",
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
      children: [(0,external_wp_i18n_namespaceObject.__)('Donate with PayPal', 'merck-digital-media-to-webp-converter'), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Icon, {
        name: "external",
        size: 16
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        className: "screen-reader-text",
        children: (0,external_wp_i18n_namespaceObject.__)('(opens in a new tab)', 'merck-digital-media-to-webp-converter')
      })]
    })]
  });
}
function LibrarySummary({
  overview
}) {
  const rows = [[(0,external_wp_i18n_namespaceObject.__)('Converted', 'merck-digital-media-to-webp-converter'), overview?.converted], [(0,external_wp_i18n_namespaceObject.__)('To convert', 'merck-digital-media-to-webp-converter'), overview?.pending], [(0,external_wp_i18n_namespaceObject.__)('Uploaded as WebP', 'merck-digital-media-to-webp-converter'), overview?.native]];
  if (overview && overview.missing > 0) rows.push([(0,external_wp_i18n_namespaceObject.__)('File missing', 'merck-digital-media-to-webp-converter'), overview.missing]);
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
    className: "mmwc-card",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
      children: (0,external_wp_i18n_namespaceObject.__)('Library', 'merck-digital-media-to-webp-converter')
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dl", {
      className: "mmwc-list",
      children: rows.map(([label, value]) => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dt", {
          children: label
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dd", {
          children: value === undefined ? '–' : number(value)
        })]
      }, label))
    })]
  });
}
function SettingsSummary({
  settings,
  onOpenSettings
}) {
  const on = (0,external_wp_i18n_namespaceObject.__)('On', 'merck-digital-media-to-webp-converter');
  const off = (0,external_wp_i18n_namespaceObject.__)('Off', 'merck-digital-media-to-webp-converter');
  let originals = (0,external_wp_i18n_namespaceObject.__)('In use', 'merck-digital-media-to-webp-converter');
  if (settings.delete_original) originals = (0,external_wp_i18n_namespaceObject.__)('Replaced, deleted', 'merck-digital-media-to-webp-converter');else if (settings.replace_original) originals = (0,external_wp_i18n_namespaceObject.__)('Replaced, kept', 'merck-digital-media-to-webp-converter');
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
    className: "mmwc-card",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
      children: (0,external_wp_i18n_namespaceObject.__)('Current setup', 'merck-digital-media-to-webp-converter')
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("dl", {
      className: "mmwc-list",
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dt", {
          children: (0,external_wp_i18n_namespaceObject.__)('Quality', 'merck-digital-media-to-webp-converter')
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dd", {
          children: settings.quality
        })]
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dt", {
          children: (0,external_wp_i18n_namespaceObject.__)('Convert new uploads', 'merck-digital-media-to-webp-converter')
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dd", {
          children: settings.auto_convert ? on : off
        })]
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dt", {
          children: (0,external_wp_i18n_namespaceObject.__)('All image sizes', 'merck-digital-media-to-webp-converter')
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dd", {
          children: settings.convert_thumbnails ? on : off
        })]
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dt", {
          children: (0,external_wp_i18n_namespaceObject.__)('Originals', 'merck-digital-media-to-webp-converter')
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("dd", {
          children: originals
        })]
      })]
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("button", {
      type: "button",
      className: "mmwc-link",
      onClick: onOpenSettings,
      children: (0,external_wp_i18n_namespaceObject.__)('Edit settings', 'merck-digital-media-to-webp-converter')
    })]
  });
}
function HeroSkeleton() {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
    className: "mmwc-skeleton",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
      className: "screen-reader-text",
      children: (0,external_wp_i18n_namespaceObject.__)('Loading your library…', 'merck-digital-media-to-webp-converter')
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("i", {
      style: {
        width: '42%',
        height: 34
      }
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("i", {
      style: {
        width: '60%'
      }
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("i", {
      style: {
        width: '100%'
      }
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("i", {
      style: {
        width: '45%'
      }
    })]
  });
}
;// ./src/admin/SettingsTab.tsx
// The third tab: the plugin's settings.




function originalsOf(settings) {
  if (settings.delete_original) return 'delete';
  return settings.replace_original ? 'replace' : 'keep';
}
function qualityHint(quality) {
  if (quality < 60) return (0,external_wp_i18n_namespaceObject.__)('Smallest files. Blur and blocks are likely to show.', 'merck-digital-media-to-webp-converter');
  if (quality < 75) return (0,external_wp_i18n_namespaceObject.__)('Small files. Fine detail may look soft.', 'merck-digital-media-to-webp-converter');
  if (quality <= 85) return (0,external_wp_i18n_namespaceObject.__)('Recommended. Small files that look like the original.', 'merck-digital-media-to-webp-converter');
  return (0,external_wp_i18n_namespaceObject.__)('Larger files, with little visible gain for most photos.', 'merck-digital-media-to-webp-converter');
}
function SettingsTab({
  draft,
  saved,
  locked,
  onChange,
  onSave
}) {
  const [saving, setSaving] = (0,external_wp_element_namespaceObject.useState)(false);
  const [error, setError] = (0,external_wp_element_namespaceObject.useState)('');
  const [confirming, setConfirming] = (0,external_wp_element_namespaceObject.useState)(false);
  const dirty = Object.keys(saved).some(key => saved[key] !== draft[key]);
  const set = changes => onChange({
    ...draft,
    ...changes
  });
  const setOriginals = value => set({
    replace_original: value !== 'keep',
    delete_original: value === 'delete'
  });
  const save = async () => {
    setConfirming(false);
    setSaving(true);
    setError('');
    try {
      await onSave();
    } catch (raw) {
      setError(raw.message);
    } finally {
      setSaving(false);
    }
  };
  const submit = event => {
    event.preventDefault();
    if (draft.delete_original && !saved.delete_original) setConfirming(true);else void save();
  };
  const choices = [{
    value: 'keep',
    label: (0,external_wp_i18n_namespaceObject.__)('Keep using the originals', 'merck-digital-media-to-webp-converter'),
    help: (0,external_wp_i18n_namespaceObject.__)('WebP copies are saved next to them. Nothing changes on your site.', 'merck-digital-media-to-webp-converter')
  }, {
    value: 'replace',
    label: (0,external_wp_i18n_namespaceObject.__)('Use WebP, keep the originals as backup', 'merck-digital-media-to-webp-converter'),
    help: (0,external_wp_i18n_namespaceObject.__)('The Media Library switches to the WebP files. The originals stay on the server.', 'merck-digital-media-to-webp-converter')
  }, {
    value: 'delete',
    label: (0,external_wp_i18n_namespaceObject.__)('Use WebP, delete the full-size originals', 'merck-digital-media-to-webp-converter'),
    help: (0,external_wp_i18n_namespaceObject.__)('Frees up space. Deleted files cannot be restored by this plugin.', 'merck-digital-media-to-webp-converter')
  }];
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("form", {
    className: "mmwc-settings",
    onSubmit: submit,
    children: [locked && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: "info",
      children: (0,external_wp_i18n_namespaceObject.__)('Settings are locked while images are being converted.', 'merck-digital-media-to-webp-converter')
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("fieldset", {
      className: "mmwc-fieldset",
      disabled: locked || saving,
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
        className: "mmwc-card mmwc-setting",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-setting-head",
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
            id: "mmwc-quality-label",
            children: (0,external_wp_i18n_namespaceObject.__)('Quality', 'merck-digital-media-to-webp-converter')
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
            children: (0,external_wp_i18n_namespaceObject.__)('Applies to images converted from now on.', 'merck-digital-media-to-webp-converter')
          })]
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-quality",
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
            className: "mmwc-quality-row",
            children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("input", {
              type: "range",
              min: 1,
              max: 100,
              value: draft.quality,
              "aria-labelledby": "mmwc-quality-label",
              "aria-describedby": "mmwc-quality-hint",
              style: {
                '--fill': `${(draft.quality - 1) / 99 * 100}%`
              },
              onChange: event => set({
                quality: Number(event.target.value)
              })
            }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("output", {
              children: draft.quality
            })]
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
            id: "mmwc-quality-hint",
            children: qualityHint(draft.quality)
          })]
        })]
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
        className: "mmwc-card mmwc-setting",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-setting-head",
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
            children: (0,external_wp_i18n_namespaceObject.__)('What to convert', 'merck-digital-media-to-webp-converter')
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
            children: (0,external_wp_i18n_namespaceObject.__)('JPG and PNG images.', 'merck-digital-media-to-webp-converter')
          })]
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Toggle, {
            label: (0,external_wp_i18n_namespaceObject.__)('Convert new uploads', 'merck-digital-media-to-webp-converter'),
            help: (0,external_wp_i18n_namespaceObject.__)('Images are converted as soon as you upload them.', 'merck-digital-media-to-webp-converter'),
            checked: draft.auto_convert,
            onChange: value => set({
              auto_convert: value
            })
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Toggle, {
            label: (0,external_wp_i18n_namespaceObject.__)('Convert all image sizes', 'merck-digital-media-to-webp-converter'),
            help: (0,external_wp_i18n_namespaceObject.__)('Includes the thumbnail, medium, large and other sizes WordPress creates.', 'merck-digital-media-to-webp-converter'),
            checked: draft.convert_thumbnails,
            onChange: value => set({
              convert_thumbnails: value
            })
          })]
        })]
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("section", {
        className: "mmwc-card mmwc-setting",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-setting-head",
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h2", {
            id: "mmwc-originals-label",
            children: (0,external_wp_i18n_namespaceObject.__)('Original images', 'merck-digital-media-to-webp-converter')
          }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
            children: (0,external_wp_i18n_namespaceObject.__)('Choose which files your site uses after a conversion.', 'merck-digital-media-to-webp-converter')
          })]
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-choices",
          role: "radiogroup",
          "aria-labelledby": "mmwc-originals-label",
          children: [choices.map(choice => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("label", {
            className: "mmwc-choice",
            children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("input", {
              type: "radio",
              name: "mmwc-originals",
              value: choice.value,
              checked: originalsOf(draft) === choice.value,
              onChange: () => setOriginals(choice.value)
            }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("span", {
              children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("strong", {
                children: choice.label
              }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
                children: choice.help
              })]
            })]
          }, choice.value)), draft.replace_original && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
            tone: draft.delete_original ? 'warning' : 'info',
            children: draft.delete_original ? (0,external_wp_i18n_namespaceObject.__)('Posts and themes that link directly to a full-size JPG or PNG will show a broken image. Back up your uploads folder first.', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('Images already placed in posts may keep their old link, and so keep showing the original.', 'merck-digital-media-to-webp-converter')
          })]
        })]
      })]
    }), error && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
      tone: "error",
      title: (0,external_wp_i18n_namespaceObject.__)('Settings were not saved', 'merck-digital-media-to-webp-converter'),
      children: error
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: `mmwc-savebar ${dirty ? 'is-dirty' : ''}`,
      children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("span", {
        role: "status",
        children: dirty ? (0,external_wp_i18n_namespaceObject.__)('You have unsaved changes.', 'merck-digital-media-to-webp-converter') : (0,external_wp_i18n_namespaceObject.__)('All changes saved.', 'merck-digital-media-to-webp-converter')
      }), dirty && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        onClick: () => onChange(saved),
        disabled: saving,
        children: (0,external_wp_i18n_namespaceObject.__)('Discard', 'merck-digital-media-to-webp-converter')
      }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Button, {
        type: "submit",
        variant: "primary",
        busy: saving,
        disabled: !dirty || locked,
        children: (0,external_wp_i18n_namespaceObject.__)('Save changes', 'merck-digital-media-to-webp-converter')
      })]
    }), confirming && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(ConfirmDialog, {
      title: (0,external_wp_i18n_namespaceObject.__)('Delete originals after converting?', 'merck-digital-media-to-webp-converter'),
      confirmLabel: (0,external_wp_i18n_namespaceObject.__)('Turn on deletion', 'merck-digital-media-to-webp-converter'),
      cancelLabel: (0,external_wp_i18n_namespaceObject.__)('Cancel', 'merck-digital-media-to-webp-converter'),
      onConfirm: () => void save(),
      onCancel: () => setConfirming(false),
      children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
        children: (0,external_wp_i18n_namespaceObject.__)('From now on, the full-size JPG or PNG is deleted as soon as its WebP version is saved. This cannot be undone, so make sure you have a backup.', 'merck-digital-media-to-webp-converter')
      })
    })]
  });
}
;// ./src/admin/App.tsx
// The screen's frame: header, tabs, and the state the tabs share.









const TABS = ['overview', 'images', 'settings'];
const readTab = () => TABS.find(tab => `#${tab}` === window.location.hash) ?? 'overview';
function App() {
  const [tab, setTab] = (0,external_wp_element_namespaceObject.useState)(readTab);
  const [settings, setSettings] = (0,external_wp_element_namespaceObject.useState)(env.settings);
  const [draft, setDraft] = (0,external_wp_element_namespaceObject.useState)(env.settings);
  const [overview, setOverview] = (0,external_wp_element_namespaceObject.useState)(null);
  const [error, setError] = (0,external_wp_element_namespaceObject.useState)('');
  const [revision, setRevision] = (0,external_wp_element_namespaceObject.useState)(0);
  const loadOverview = (0,external_wp_element_namespaceObject.useCallback)(async () => {
    setError('');
    try {
      setOverview(await api.overview());
    } catch (raw) {
      setError(raw.message);
    }
  }, []);
  const onRunEnd = (0,external_wp_element_namespaceObject.useCallback)(() => {
    void loadOverview();
    setRevision(value => value + 1);
  }, [loadOverview]);
  const {
    run,
    start,
    stop
  } = useBulkRun(onRunEnd);
  const active = isActive(run);
  (0,external_wp_element_namespaceObject.useEffect)(() => {
    void loadOverview();
  }, [loadOverview]);

  // The tab is part of the address, so links and the back button work.
  (0,external_wp_element_namespaceObject.useEffect)(() => {
    const update = () => setTab(readTab());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const openSettings = () => {
    window.location.hash = 'settings';
  };
  const saveSettings = async () => {
    const saved = await api.saveSettings(draft);
    setSettings(saved);
    setDraft(saved);
    // The "original images" choice changes which images count as converted.
    void loadOverview();
  };
  const labels = {
    overview: (0,external_wp_i18n_namespaceObject.__)('Overview', 'merck-digital-media-to-webp-converter'),
    images: (0,external_wp_i18n_namespaceObject.__)('Images', 'merck-digital-media-to-webp-converter'),
    settings: (0,external_wp_i18n_namespaceObject.__)('Settings', 'merck-digital-media-to-webp-converter')
  };
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
    className: "mmwc-app",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("header", {
      className: "mmwc-header",
      children: /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
        className: "mmwc-inner",
        children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
          className: "mmwc-brand",
          children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Logo, {}), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
            children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("h1", {
              children: (0,external_wp_i18n_namespaceObject.__)('Media to WebP Converter', 'merck-digital-media-to-webp-converter')
            }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("p", {
              children: (0,external_wp_i18n_namespaceObject.__)('by Merck Digital', 'merck-digital-media-to-webp-converter')
            })]
          })]
        }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("nav", {
          className: "mmwc-tabs",
          "aria-label": (0,external_wp_i18n_namespaceObject.__)('Media to WebP Converter sections', 'merck-digital-media-to-webp-converter'),
          children: TABS.map(key => /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("a", {
            href: `#${key}`,
            "aria-current": tab === key ? 'page' : undefined,
            children: labels[key]
          }, key))
        })]
      })
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("div", {
      className: "mmwc-inner mmwc-main",
      children: [!env.supported && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(Notice, {
        tone: "error",
        title: (0,external_wp_i18n_namespaceObject.__)('This server cannot create WebP files', 'merck-digital-media-to-webp-converter'),
        children: (0,external_wp_i18n_namespaceObject.__)('Ask your host to enable WebP support in the GD or Imagick PHP extension, then reload this page.', 'merck-digital-media-to-webp-converter')
      }), tab === 'overview' && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(OverviewTab, {
        overview: overview,
        error: error,
        settings: settings,
        run: run,
        onStart: () => void start(),
        onStartOver: () => void start(true),
        onStop: stop,
        onRetry: () => void loadOverview(),
        onOpenSettings: openSettings
      }), tab === 'images' && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(ImagesTab, {
        bulkActive: active,
        revision: revision,
        onConverted: () => void loadOverview()
      }), tab === 'settings' && /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(SettingsTab, {
        draft: draft,
        saved: settings,
        locked: active,
        onChange: setDraft,
        onSave: saveSettings
      })]
    })]
  });
}

/** A large frame and the smaller one it becomes. */
function Logo() {
  return /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsxs)("svg", {
    width: "40",
    height: "40",
    viewBox: "0 0 40 40",
    fill: "none",
    "aria-hidden": "true",
    focusable: "false",
    children: [/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("rect", {
      width: "40",
      height: "40",
      rx: "9",
      fill: "#2563eb"
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("path", {
      d: "M31 16v-2.5a3.5 3.5 0 00-3.5-3.5h-15A3.5 3.5 0 009 13.5v13a3.5 3.5 0 003.5 3.5H15",
      stroke: "#fff",
      strokeOpacity: ".6",
      strokeWidth: "2",
      strokeLinecap: "round"
    }), /*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)("rect", {
      x: "19",
      y: "20",
      width: "12",
      height: "10",
      rx: "2.5",
      fill: "#fff"
    })]
  });
}
;// ./src/admin/index.tsx
// Media › Media to WebP, on WordPress' own React.




const container = document.getElementById('mmwc-root');
if (container) (0,external_wp_element_namespaceObject.createRoot)(container).render(/*#__PURE__*/(0,external_ReactJSXRuntime_namespaceObject.jsx)(App, {}));
/******/ })()
;