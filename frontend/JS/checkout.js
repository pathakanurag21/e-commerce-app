document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const token = localStorage.getItem('userToken');

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    if (!token) {
        alert('You must be logged in to place an order! Redirecting to login page...');
        window.location.href = 'login.html';
        return;
    }

    // Helper function to check if an ID is a valid 24-character Hex MongoDB ObjectId
    const isValidObjectId = (id) => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id);

    // Map cart items so MongoDB receives a valid ObjectId
    const orderItems = cart.map(item => {
        const itemObj = {
            name: item.name,
            quantity: item.qty || 1,
            price: item.price
        };

        // Only attach product ID if it is a valid MongoDB ObjectId
        if (isValidObjectId(item.id)) {
            itemObj.product = item.id;
        } else if (isValidObjectId(item._id)) {
            itemObj.product = item._id;
        }

        return itemObj;
    });

    const orderData = {
        orderItems: orderItems,
        shippingAddress: {
            address: document.getElementById('addressInput').value,
            city: document.getElementById('cityInput').value,
            postalCode: document.getElementById('zipInput').value
        },
        totalPrice: cart.reduce((acc, item) => acc + (item.price * (item.qty || 1)), 0)
    };

    try {
        const res = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        });

        const data = await res.json();

        if (res.ok) {
            alert('🎉 Order Placed Successfully! Order ID: ' + data._id);
            localStorage.removeItem('cart');
            window.location.href = 'orders.html';
        } else {
            alert('Order Error: ' + (data.message || 'Failed to place order'));
        }
    } catch (err) {
        alert('Network Error: Unable to reach http://localhost:5000. Is server.js running?');
    }
});