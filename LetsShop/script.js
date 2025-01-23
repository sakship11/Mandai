function calculatePrice(product) {
    const prices = {
        cabbage: 21.00, // Price per kg
        carrot: 19.70,  // Price per kg
        cauliflower: 36.17, // Price per kg
        onion:29.59,
        potato:43.00,
        tomato:19.72,
        ladyfinger:57.63,
        cucumber:34.00,
        coriander:35.08,
        garlic:380.00,
        brinjal_black:38.36,
        methi:31.78,
        shepu:20.00,
        spinch:20.00,
        springonion:20.00,
        brinjal:40.00,
        cucumber_a:10.00,
        broccoli:32.00,
        green_peas:29.5,
        apple:145.00,
        grapes:189.48,
        mango:500.00,
        pineapple:80.16,
        banana:80.00,
        orange:61.5,
        watermelon:46.00,
        pomogranate:397.81,
        papaya:65.75

    };

    const quantityElement = document.getElementById(`quantity-${product}`);
    
    const quantity = parseFloat(quantityElement.value); 
    
    const productPrice = prices[product];

    if (!isNaN(quantity)) {
        const totalPrice = productPrice * quantity;

        const totalPriceElement = document.getElementById(`total_price-${product}`);
        totalPriceElement.textContent = `Total Price: ₹${totalPrice.toFixed(2)}`;
    } else {
        console.error("Invalid quantity selected for product:", product);
    }
}


