document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id');

    if (!productId) {
        document.getElementById('productDetailContainer').innerHTML = '<p>Product not found.</p>';
        return;
    }

    try {
        const product = await fetchProductById(productId);
        document.getElementById('productDetailContainer').innerHTML = `
            <div class="main-image-box">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <span class="badge">${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                <h1>${product.name}</h1>
                <p class="price">$${product.price.toFixed(2)}</p>
                <p class="description">${product.description}</p>
                <button onclick="addToCartAndRedirect('${product._id}', '${product.name}', ${product.price})" class="btn btn-primary">Add to Cart</button>
            </div>
        `;
    } catch (err) {
        document.getElementById('productDetailContainer').innerHTML = '<p>Error loading product details.</p>';
    }
});

function addToCartAndRedirect(id, name, price) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({ id, name, price, qty: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));
    window.location.href = 'index.html';
}