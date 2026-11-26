// The page of the aliens-theme command: the Theme editor in the language and color scheme of the browser.
import { mountThemeStudio } from './studio.mjs';

document.documentElement.lang = navigator.language || 'en';
if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
mountThemeStudio(document.getElementById('app'));
