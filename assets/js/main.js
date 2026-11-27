(() => {
    const orderForm = document.querySelector('[data-order-form]');

    if (!orderForm) return;

    const orderTypes = orderForm.querySelectorAll('input[name="order-type"]');

    orderForm.addEventListener('submit', (event) => event.preventDefault());

    document.querySelectorAll('[data-order-link]').forEach((link) => {
        link.addEventListener('click', () => {
            const choice = Array.from(orderTypes).find((input) => input.value === link.dataset.orderLink);

            if (choice) choice.checked = true;
        });
    });
})();
