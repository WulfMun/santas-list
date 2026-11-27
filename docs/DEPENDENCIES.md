# Baseline inventory

The 83,222-byte v11.7 file contains inline HTML, CSS, JavaScript and interface artwork. It has no package manifest or externally loaded script or stylesheet. It uses browser dialogs, Local Storage, Web Animations, pointer events, File/Blob APIs, canvas for photo resizing, history and optional vibration.

People have budgets, allowances, interests and gifts. Gifts have prices, categories, status, optional links, photos and tracking fields. The app includes spending summaries, person reordering, gift ideas, wishlist, notes, year archives, themes, animation preferences and backup tools. The approved visual code is preserved byte for byte.

| Local Storage key | Data |
| --- | --- |
| `santas-list-v1` | People and nested gifts |
| `santas-list-overall` | Optional overall budget |
| `santas-theme` | Theme selection |
| `santas-v10-extra` | Preferences, notes, wishlist, year archives and backup timing |

Legacy restore accepts a people array or a versioned object. Test file and text backup separately because their implementations differ. Opening stores or tracking sites, fetching product details, and viewing remote product images can require an internet connection. Core data stays local.

For a future Android APK, package the standalone page locally and validate the WebView's stable storage origin, imports, exports and migration from existing installs. Keep serialized data compatible. If sync is later approved, introduce it behind the storage boundary with explicit migration and conflict handling.
