document.addEventListener('DOMContentLoaded', renderFullCart);

function renderFullCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const container = document.getElementById('fullCartList');
    const totalEl = document.getElementById('fullCartTotal');

    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
        totalEl.textContent = '$0.00';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map((item, index) => {
        total += item.price * item.qty;
        return `
            <div class="api-toggle-box" style="justify-content: space-between;">
                <div>
                    <strong>${item.name}</strong> - $${item.price} x ${item.qty}
                </div>
                <button onclick="removeItem(${index})" class="btn btn-secondary">Remove</button>
            </div>
        `;
    }).join('');

    totalEl.textContent = `$${total.toFixed(2)}`;
}

function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderFullCart();
}