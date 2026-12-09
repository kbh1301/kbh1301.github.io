import Icon, { addIcon } from '@iconify/svelte/dist/OfflineIcon.svelte';
import icons from './assets/icons.json';

// Only the icons used by this site. Attribution is in static/icon-licenses.txt.
for (const [name, icon] of Object.entries(icons)) addIcon(name, icon);

export default Icon;
