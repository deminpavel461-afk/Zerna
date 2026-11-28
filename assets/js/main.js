if (location.protocol !== 'file:' && new URLSearchParams(location.search).get('tweaker') === '1') {
    import('./modules/tweaker.js').then(({ initTweaker }) => initTweaker()).catch((error) => {
        console.error('Не удалось открыть Tweaker', error);
        const notice = document.createElement('p');
        notice.setAttribute('role', 'alert');
        notice.textContent = 'Не удалось открыть настройки дизайна. Обновите страницу и попробуйте снова.';
        document.body.prepend(notice);
    });
}
