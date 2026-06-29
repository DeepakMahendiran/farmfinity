package com.farmfinity;

import com.farmfinity.entities.*;
import com.farmfinity.repositories.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@SpringBootApplication
public class FarmfinityApplication {
    public static void main(String[] args) {
        SpringApplication.run(FarmfinityApplication.class, args);
    }

    @Bean
    public CommandLineRunner dataInitializer(
            UserRepository userRepository,
            ProductRepository productRepository,
            ProductImageRepository productImageRepository,
            PasswordEncoder encoder) {
        return args -> {
            if (userRepository.count() == 0) {
                // 1. Create Admin
                User admin = User.builder()
                        .email("admin@farmfinity.com")
                        .password(encoder.encode("admin123"))
                        .name("Global Admin")
                        .phone("+91 99999 88888")
                        .address("Admin Office, Coimbatore")
                        .latitude(11.0168)
                        .longitude(76.9558)
                        .role(UserRole.ROLE_ADMIN)
                        .isVerified(true)
                        .createdAt(LocalDateTime.now())
                        .build();
                userRepository.save(admin);

                // 2. Create Farmer
                User farmer = User.builder()
                        .email("farmer@farmfinity.com")
                        .password(encoder.encode("farmer123"))
                        .name("Farmer Rajesh")
                        .phone("+91 98765 43210")
                        .address("Green Valley Farms, Pollachi")
                        .latitude(10.9790) // Pollachi coords
                        .longitude(77.0108)
                        .role(UserRole.ROLE_FARMER)
                        .isVerified(true) // Auto-verified for demo ease
                        .createdAt(LocalDateTime.now())
                        .build();
                userRepository.save(farmer);

                // 3. Create Consumer
                User consumer = User.builder()
                        .email("consumer@farmfinity.com")
                        .password(encoder.encode("consumer123"))
                        .name("Buyer Ramesh")
                        .phone("+91 94444 33333")
                        .address("Gandhipuram, Coimbatore")
                        .latitude(11.0183)
                        .longitude(76.9650)
                        .role(UserRole.ROLE_CONSUMER)
                        .isVerified(true)
                        .createdAt(LocalDateTime.now())
                        .build();
                userRepository.save(consumer);

                // 4. Create exactly 20 initial products under the farmer
                Product tomatoes = Product.builder()
                        .farmer(farmer)
                        .name("Organic Tomatoes")
                        .description("Freshly harvested organic vine tomatoes, pesticide free, juicy and rich in Vitamin C.")
                        .category(ProductCategory.VEGETABLES)
                        .pricePerUnit(BigDecimal.valueOf(40))
                        .unit("kg")
                        .stockQuantity(120.0)
                        .rating(4.8)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(tomatoes);

                productImageRepository.save(ProductImage.builder()
                        .product(tomatoes)
                        .imageUrl("https://images.unsplash.com/photo-1595855759920-86582396756a?w=500")
                        .build());

                Product mangoes = Product.builder()
                        .farmer(farmer)
                        .name("Alphonso Mangoes")
                        .description("Sweet and delicious premium quality Alphonso mangoes, ripened naturally.")
                        .category(ProductCategory.FRUITS)
                        .pricePerUnit(BigDecimal.valueOf(180))
                        .unit("kg")
                        .stockQuantity(50.0)
                        .rating(5.0)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(mangoes);

                productImageRepository.save(ProductImage.builder()
                        .product(mangoes)
                        .imageUrl("https://images.unsplash.com/photo-1553279768-865429fa0078?w=500")
                        .build());

                Product rice = Product.builder()
                        .farmer(farmer)
                        .name("Premium Basmati Rice")
                        .description("Long grain aromatic Basmati rice, aged for 2 years. Perfect for Biryani and daily use.")
                        .category(ProductCategory.GRAINS)
                        .pricePerUnit(BigDecimal.valueOf(120))
                        .unit("kg")
                        .stockQuantity(250.0)
                        .rating(4.9)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(rice);

                productImageRepository.save(ProductImage.builder()
                        .product(rice)
                        .imageUrl("https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500")
                        .build());

                Product turmeric = Product.builder()
                        .farmer(farmer)
                        .name("Organic Turmeric Powder")
                        .description("Pure organic turmeric powder with high curcumin content, processed from handpicked roots.")
                        .category(ProductCategory.ORGANIC)
                        .pricePerUnit(BigDecimal.valueOf(250))
                        .unit("kg")
                        .stockQuantity(75.0)
                        .rating(4.7)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(turmeric);

                productImageRepository.save(ProductImage.builder()
                        .product(turmeric)
                        .imageUrl("https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500")
                        .build());

                Product milk = Product.builder()
                        .farmer(farmer)
                        .name("Fresh Cow Milk")
                        .description("Pure and fresh cow milk, pasteurized and bottled directly at our dairy farm.")
                        .category(ProductCategory.DAIRY)
                        .pricePerUnit(BigDecimal.valueOf(60))
                        .unit("litre")
                        .stockQuantity(100.0)
                        .rating(4.6)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(milk);

                productImageRepository.save(ProductImage.builder()
                        .product(milk)
                        .imageUrl("https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500")
                        .build());

                Product pulses = Product.builder()
                        .farmer(farmer)
                        .name("Yellow Moong Dal")
                        .description("Unpolished yellow Moong Dal pulses, rich in protein and dietary fiber.")
                        .category(ProductCategory.PULSES)
                        .pricePerUnit(BigDecimal.valueOf(140))
                        .unit("kg")
                        .stockQuantity(150.0)
                        .rating(4.5)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(pulses);

                productImageRepository.save(ProductImage.builder()
                        .product(pulses)
                        .imageUrl("https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=500")
                        .build());

                Product potatoes = Product.builder()
                        .farmer(farmer)
                        .name("Fresh Potatoes")
                        .description("Starchy farm-grown potatoes, selected for cooking, boiling, or baking.")
                        .category(ProductCategory.VEGETABLES)
                        .pricePerUnit(BigDecimal.valueOf(30))
                        .unit("kg")
                        .stockQuantity(300.0)
                        .rating(4.7)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(potatoes);

                productImageRepository.save(ProductImage.builder()
                        .product(potatoes)
                        .imageUrl("https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500")
                        .build());

                Product honey = Product.builder()
                        .farmer(farmer)
                        .name("Organic Forest Honey")
                        .description("100% pure raw wild forest honey, unfiltered and direct from natural hives.")
                        .category(ProductCategory.ORGANIC)
                        .pricePerUnit(BigDecimal.valueOf(450))
                        .unit("kg")
                        .stockQuantity(40.0)
                        .rating(4.9)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(honey);

                productImageRepository.save(ProductImage.builder()
                        .product(honey)
                        .imageUrl("https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500")
                        .build());

                Product spinach = Product.builder()
                        .farmer(farmer)
                        .name("Fresh Spinach / Palak")
                        .description("Crisp, leafy green spinach bundles, rich in iron, harvested daily at dawn.")
                        .category(ProductCategory.VEGETABLES)
                        .pricePerUnit(BigDecimal.valueOf(20))
                        .unit("bundle")
                        .stockQuantity(80.0)
                        .rating(4.6)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(spinach);

                productImageRepository.save(ProductImage.builder()
                        .product(spinach)
                        .imageUrl("https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500")
                        .build());

                Product wheat = Product.builder()
                        .farmer(farmer)
                        .name("Whole Wheat Flour")
                        .description("Stoneground premium quality whole wheat flour (Atta) for soft rotis.")
                        .category(ProductCategory.GRAINS)
                        .pricePerUnit(BigDecimal.valueOf(55))
                        .unit("kg")
                        .stockQuantity(500.0)
                        .rating(4.8)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(wheat);

                productImageRepository.save(ProductImage.builder()
                        .product(wheat)
                        .imageUrl("https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500")
                        .build());

                Product almonds = Product.builder()
                        .farmer(farmer)
                        .name("Raw Organic Almonds")
                        .description("Nutritious and premium quality raw Californian almonds, unsalted and chemical-free.")
                        .category(ProductCategory.ORGANIC)
                        .pricePerUnit(BigDecimal.valueOf(850))
                        .unit("kg")
                        .stockQuantity(60.0)
                        .rating(4.9)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(almonds);

                productImageRepository.save(ProductImage.builder()
                        .product(almonds)
                        .imageUrl("https://images.unsplash.com/photo-1508840477402-740b491d3877?w=500")
                        .build());

                Product eggs = Product.builder()
                        .farmer(farmer)
                        .name("Farm Fresh Eggs")
                        .description("Free-range organic brown chicken eggs, rich in protein, selected for freshness.")
                        .category(ProductCategory.DAIRY)
                        .pricePerUnit(BigDecimal.valueOf(60))
                        .unit("dozen")
                        .stockQuantity(150.0)
                        .rating(4.7)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(eggs);

                productImageRepository.save(ProductImage.builder()
                        .product(eggs)
                        .imageUrl("https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=500")
                        .build());

                Product rajma = Product.builder()
                        .farmer(farmer)
                        .name("Red Kidney Beans")
                        .description("Unpolished premium red kidney beans (Rajma), high in protein and fiber.")
                        .category(ProductCategory.PULSES)
                        .pricePerUnit(BigDecimal.valueOf(150))
                        .unit("kg")
                        .stockQuantity(120.0)
                        .rating(4.6)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(rajma);

                productImageRepository.save(ProductImage.builder()
                        .product(rajma)
                        .imageUrl("https://images.unsplash.com/photo-1585996388965-0373df332155?w=500")
                        .build());

                Product cauliflower = Product.builder()
                        .farmer(farmer)
                        .name("Fresh Cauliflower")
                        .description("Organic white cauliflower heads, pesticide-free, rich in antioxidants.")
                        .category(ProductCategory.VEGETABLES)
                        .pricePerUnit(BigDecimal.valueOf(40))
                        .unit("piece")
                        .stockQuantity(90.0)
                        .rating(4.5)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(cauliflower);

                productImageRepository.save(ProductImage.builder()
                        .product(cauliflower)
                        .imageUrl("https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=500")
                        .build());

                Product oranges = Product.builder()
                        .farmer(farmer)
                        .name("Nagpur Sweet Oranges")
                        .description("Sweet and tangy fresh Nagpur oranges, thin rind, high juice content.")
                        .category(ProductCategory.FRUITS)
                        .pricePerUnit(BigDecimal.valueOf(90))
                        .unit("kg")
                        .stockQuantity(180.0)
                        .rating(4.8)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(oranges);

                productImageRepository.save(ProductImage.builder()
                        .product(oranges)
                        .imageUrl("https://images.unsplash.com/photo-1547514701-42782101795e?w=500")
                        .build());

                Product brownRice = Product.builder()
                        .farmer(farmer)
                        .name("Unpolished Brown Rice")
                        .description("Nutritious and whole grain unpolished brown rice, ideal for healthy meals.")
                        .category(ProductCategory.GRAINS)
                        .pricePerUnit(BigDecimal.valueOf(95))
                        .unit("kg")
                        .stockQuantity(200.0)
                        .rating(4.7)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(brownRice);

                productImageRepository.save(ProductImage.builder()
                        .product(brownRice)
                        .imageUrl("https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500")
                        .build());

                Product curd = Product.builder()
                        .farmer(farmer)
                        .name("Organic Creamy Yogurt")
                        .description("Creamy thick organic curd, set naturally using pure cow milk without preservatives.")
                        .category(ProductCategory.DAIRY)
                        .pricePerUnit(BigDecimal.valueOf(80))
                        .unit("kg")
                        .stockQuantity(110.0)
                        .rating(4.8)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(curd);

                productImageRepository.save(ProductImage.builder()
                        .product(curd)
                        .imageUrl("https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500")
                        .build());

                Product chickpeas = Product.builder()
                        .farmer(farmer)
                        .name("Chickpeas / Kabuli Chana")
                        .description("Premium bold size chickpeas (Kabuli Chana), easy to cook and rich in proteins.")
                        .category(ProductCategory.PULSES)
                        .pricePerUnit(BigDecimal.valueOf(130))
                        .unit("kg")
                        .stockQuantity(160.0)
                        .rating(4.7)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(chickpeas);

                productImageRepository.save(ProductImage.builder()
                        .product(chickpeas)
                        .imageUrl("https://images.unsplash.com/photo-1585996388965-0373df332155?w=500")
                        .build());

                Product coconutOil = Product.builder()
                        .farmer(farmer)
                        .name("Cold Pressed Coconut Oil")
                        .description("100% pure cold pressed extra virgin coconut oil, ideal for cooking and hair care.")
                        .category(ProductCategory.ORGANIC)
                        .pricePerUnit(BigDecimal.valueOf(320))
                        .unit("litre")
                        .stockQuantity(90.0)
                        .rating(4.9)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(coconutOil);

                productImageRepository.save(ProductImage.builder()
                        .product(coconutOil)
                        .imageUrl("https://images.unsplash.com/photo-1622484211148-716b509ef548?w=500")
                        .build());

                Product greenPeas = Product.builder()
                        .farmer(farmer)
                        .name("Organic Green Peas")
                        .description("Sweet and crisp organic green peas, handpicked from organic pods.")
                        .category(ProductCategory.VEGETABLES)
                        .pricePerUnit(BigDecimal.valueOf(70))
                        .unit("kg")
                        .stockQuantity(140.0)
                        .rating(4.6)
                        .createdAt(LocalDateTime.now())
                        .build();
                productRepository.save(greenPeas);

                productImageRepository.save(ProductImage.builder()
                        .product(greenPeas)
                        .imageUrl("https://images.unsplash.com/photo-1592394533824-9440e5d68530?w=500")
                        .build());

                System.out.println(">>> Demo data pre-populated successfully with exactly 20 agricultural products!");
                System.out.println("    Admin: admin@farmfinity.com / admin123");
                System.out.println("    Farmer: farmer@farmfinity.com / farmer123");
                System.out.println("    Consumer: consumer@farmfinity.com / consumer123");
            }
        };
    }
}
