package com.farmfinity.services;

import com.farmfinity.entities.*;
import com.farmfinity.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class ProductSeedingService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageRepository productImageRepository;

    @Transactional
    public void seedFarmerProductsIfEmpty(User farmer) {
        if (farmer == null || farmer.getRole() != UserRole.ROLE_FARMER) {
            return;
        }

        // Check if this farmer already has products
        long count = productRepository.findByFarmerId(farmer.getId()).size();
        if (count > 0) {
            return;
        }

        // Seed 20 premium agricultural products
        createProduct(farmer, "Organic Tomatoes", "Freshly harvested organic vine tomatoes, pesticide free, juicy and rich in Vitamin C.", 
                ProductCategory.VEGETABLES, BigDecimal.valueOf(40), "kg", 120.0, 4.8, 
                "https://images.unsplash.com/photo-1595855759920-86582396756a?w=500");

        createProduct(farmer, "Alphonso Mangoes", "Sweet and delicious premium quality Alphonso mangoes, ripened naturally.", 
                ProductCategory.FRUITS, BigDecimal.valueOf(180), "kg", 50.0, 5.0, 
                "https://images.unsplash.com/photo-1553279768-865429fa0078?w=500");

        createProduct(farmer, "Premium Basmati Rice", "Long grain aromatic Basmati rice, aged for 2 years. Perfect for Biryani and daily use.", 
                ProductCategory.GRAINS, BigDecimal.valueOf(120), "kg", 250.0, 4.9, 
                "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500");

        createProduct(farmer, "Organic Turmeric Powder", "Pure organic turmeric powder with high curcumin content, processed from handpicked roots.", 
                ProductCategory.ORGANIC, BigDecimal.valueOf(250), "kg", 75.0, 4.7, 
                "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500");

        createProduct(farmer, "Fresh Cow Milk", "Pure and fresh cow milk, pasteurized and bottled directly at our dairy farm.", 
                ProductCategory.DAIRY, BigDecimal.valueOf(60), "litre", 100.0, 4.6, 
                "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500");

        createProduct(farmer, "Yellow Moong Dal", "Unpolished yellow Moong Dal pulses, rich in protein and dietary fiber.", 
                ProductCategory.PULSES, BigDecimal.valueOf(140), "kg", 150.0, 4.5, 
                "https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=500");

        createProduct(farmer, "Fresh Potatoes", "Starchy farm-grown potatoes, selected for cooking, boiling, or baking.", 
                ProductCategory.VEGETABLES, BigDecimal.valueOf(30), "kg", 300.0, 4.7, 
                "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500");

        createProduct(farmer, "Organic Forest Honey", "100% pure raw wild forest honey, unfiltered and direct from natural hives.", 
                ProductCategory.ORGANIC, BigDecimal.valueOf(450), "kg", 40.0, 4.9, 
                "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500");

        createProduct(farmer, "Fresh Spinach / Palak", "Crisp, leafy green spinach bundles, rich in iron, harvested daily at dawn.", 
                ProductCategory.VEGETABLES, BigDecimal.valueOf(20), "bundle", 80.0, 4.6, 
                "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500");

        createProduct(farmer, "Whole Wheat Flour", "Stoneground premium quality whole wheat flour (Atta) for soft rotis.", 
                ProductCategory.GRAINS, BigDecimal.valueOf(55), "kg", 500.0, 4.8, 
                "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500");

        createProduct(farmer, "Raw Organic Almonds", "Nutritious and premium quality raw Californian almonds, unsalted and chemical-free.", 
                ProductCategory.ORGANIC, BigDecimal.valueOf(850), "kg", 60.0, 4.9, 
                "https://images.unsplash.com/photo-1508840477402-740b491d3877?w=500");

        createProduct(farmer, "Farm Fresh Eggs", "Free-range organic brown chicken eggs, rich in protein, selected for freshness.", 
                ProductCategory.DAIRY, BigDecimal.valueOf(60), "dozen", 150.0, 4.7, 
                "https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=500");

        createProduct(farmer, "Red Kidney Beans", "Unpolished premium red kidney beans (Rajma), high in protein and fiber.", 
                ProductCategory.PULSES, BigDecimal.valueOf(150), "kg", 120.0, 4.6, 
                "https://images.unsplash.com/photo-1585996388965-0373df332155?w=500");

        createProduct(farmer, "Fresh Cauliflower", "Organic white cauliflower heads, pesticide-free, rich in antioxidants.", 
                ProductCategory.VEGETABLES, BigDecimal.valueOf(40), "piece", 90.0, 4.5, 
                "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=500");

        createProduct(farmer, "Nagpur Sweet Oranges", "Sweet and tangy fresh Nagpur oranges, thin rind, high juice content.", 
                ProductCategory.FRUITS, BigDecimal.valueOf(90), "kg", 180.0, 4.8, 
                "https://images.unsplash.com/photo-1547514701-42782101795e?w=500");

        createProduct(farmer, "Unpolished Brown Rice", "Nutritious and whole grain unpolished brown rice, ideal for healthy meals.", 
                ProductCategory.GRAINS, BigDecimal.valueOf(95), "kg", 200.0, 4.7, 
                "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500");

        createProduct(farmer, "Organic Creamy Yogurt", "Creamy thick organic curd, set naturally using pure cow milk without preservatives.", 
                ProductCategory.DAIRY, BigDecimal.valueOf(80), "kg", 110.0, 4.8, 
                "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500");

        createProduct(farmer, "Chickpeas / Kabuli Chana", "Premium bold size chickpeas (Kabuli Chana), easy to cook and rich in proteins.", 
                ProductCategory.PULSES, BigDecimal.valueOf(130), "kg", 160.0, 4.7, 
                "https://images.unsplash.com/photo-1585996388965-0373df332155?w=500");

        createProduct(farmer, "Cold Pressed Coconut Oil", "100% pure cold pressed extra virgin coconut oil, ideal for cooking and hair care.", 
                ProductCategory.ORGANIC, BigDecimal.valueOf(320), "litre", 90.0, 4.9, 
                "https://images.unsplash.com/photo-1622484211148-716b509ef548?w=500");

        createProduct(farmer, "Organic Green Peas", "Sweet and crisp organic green peas, handpicked from organic pods.", 
                ProductCategory.VEGETABLES, BigDecimal.valueOf(70), "kg", 140.0, 4.6, 
                "https://images.unsplash.com/photo-1592394533824-9440e5d68530?w=500");
    }

    private void createProduct(User farmer, String name, String desc, ProductCategory cat, BigDecimal price, String unit, Double stock, Double rating, String imgUrl) {
        Product p = Product.builder()
                .farmer(farmer)
                .name(name)
                .description(desc)
                .category(cat)
                .pricePerUnit(price)
                .unit(unit)
                .stockQuantity(stock)
                .rating(rating)
                .createdAt(LocalDateTime.now())
                .build();
        Product saved = productRepository.save(p);

        productImageRepository.save(ProductImage.builder()
                .product(saved)
                .imageUrl(imgUrl)
                .build());
    }
}
