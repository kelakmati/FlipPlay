import { initPasswordToggles } from './ui.js';
import { initLoginPage, initRegisterPage } from './auth.js';
import { initHomePage } from './media.js';
import { initCreatorStudio } from './studio.js';

document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
    const page = document.body.dataset.page;

    if (page === 'home') initHomePage();
    if (page === 'login') initLoginPage();
    if (page === 'register') initRegisterPage();
    if (page === 'creator-studio') initCreatorStudio();
});