import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChannelService, Product, ProductCategory } from '../services/channel-service';
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-first-component',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './first-component.html',
  styleUrl: './first-component.css'
})
export class FirstComponent implements OnInit {

  // Product-related properties
  products: Product[] = [];
  loading: boolean = false;
  selectedCategory: string = 'all';
  searchTerm: string = '';
  categories: ProductCategory[] = [];


  title = 'Product Catalog - Angular Tutorial';
  
  constructor(private chService: ChannelService) {
    // Initialize arrays to ensure they're always arrays
    this.products = [];
    this.categories = [];
  }

  ngOnInit(): void {
    console.log('🔄 FirstComponent ngOnInit called');
    console.log('🔧 ChannelService available:', !!this.chService);
    console.log('🔧 Environment API URL:', environment.apiUrl);
    console.log('🔧 Environment Backend URL:', environment.backendUrl);
    
    // Add some test data to see if the UI works
    console.log('🧪 Adding test data to verify UI functionality...');
    this.categories = [
      { id: 1, name: 'Test Category 1' },
      { id: 2, name: 'Test Category 2' }
    ];
    this.products = [
      { id: 1, name: 'Test Product 1', description: 'Test Description 1', price: 10.99, productCategoryId: 1 },
      { id: 2, name: 'Test Product 2', description: 'Test Description 2', price: 20.99, productCategoryId: 2 }
    ];
    console.log('🧪 Test data added - Products:', this.products.length, 'Categories:', this.categories.length);
    
    // Test API connectivity
    console.log('🔧 Testing API connectivity...');
    this.loadAllProductsFromCategories(); // Use the new method to get all products
    this.loadCategories();
    this.f();
  }
  
  f(){
    console.log('📝 Component title:', this.title);
    this.chService.getValue(this.title);
  }

  // ==================== TRACKING METHODS ====================

  // TrackBy function for categories to improve performance
  trackByCategory(index: number, category: ProductCategory): number {
    return category.id;
  }

  // TrackBy function for products to improve performance
  trackByProduct(index: number, product: Product): number {
    return product.id;
  }

  // ==================== PRODUCT METHODS ====================

  // Load all products from all categories using the categories endpoint
  loadAllProductsFromCategories(): void {
    console.log('📦 Starting to load all products from all categories...');
    this.loading = true;
    
    this.chService.getCategoriesWithProducts().subscribe({
      next: (categories: any[]) => {
        console.log('✅ All categories with products received:', categories);
        
        // Extract all products from all categories
        let allProducts: any[] = [];
        categories.forEach(category => {
          if (category.products) {
            const categoryProducts = category.products.$values || category.products || [];
            console.log(`📋 Category "${category.name}" has ${categoryProducts.length} products`);
            allProducts = allProducts.concat(categoryProducts);
          }
        });
        
        console.log(`✅ Total products loaded: ${allProducts.length}`);
        console.log('📋 All products:', allProducts.map((p: any) => `ID: ${p.id}, Name: ${p.name}, Category: ${p.productCategoryId}`));
        
        this.products = allProducts;
        this.loading = false;
        
        // Display products in console
        this.chService.displayProducts(this.products);
      },
      error: (error: any) => {
        console.error('❌ Error loading all products from categories:', error);
        this.products = [];
        this.loading = false;
      }
    });
  }

  // Load all products
  loadProducts(): void {
    console.log('📦 Starting to load products...');
    this.loading = true;
    
    try {
      this.chService.getProducts().subscribe({
        next: (products) => {
          console.log('✅ Products received in component:', products);
          console.log('✅ Is products array?', Array.isArray(products));
          console.log('✅ Products type:', typeof products);
          console.log('✅ Products length:', products?.length);
          console.log('✅ Products constructor:', products?.constructor?.name);
          console.log('✅ Products stringified:', JSON.stringify(products).substring(0, 200));
          
          // Ensure we have a proper array
          if (Array.isArray(products)) {
            this.products = products;
          } else {
            console.warn('⚠️ Products is not an array, trying to convert:', products);
            // Try to extract array from object if it's wrapped
            const productData = products as any;
            if (productData && typeof productData === 'object') {
              if (productData.$values && Array.isArray(productData.$values)) {
                this.products = productData.$values;
                console.log('✅ Extracted array from $values property');
              } else if (productData.data && Array.isArray(productData.data)) {
                this.products = productData.data;
                console.log('✅ Extracted array from data property');
              } else {
                console.error('❌ Cannot extract array from object:', Object.keys(productData));
                this.products = [];
              }
            } else {
              console.warn('⚠️ Products is not an object, initializing empty array');
              this.products = [];
            }
          }
          
          this.loading = false;
          console.log('✅ Products loaded successfully. Count:', this.products.length);
          
          // Display products in console
          this.chService.displayProducts(this.products);
        },
        error: (error) => {
          console.error('❌ Error loading products:', error);
          this.products = []; // Ensure we have an empty array on error
          this.loading = false;
        }
      });
    } catch (error) {
      console.error('❌ Exception in loadProducts:', error);
      this.products = []; // Ensure we have an empty array on exception
      this.loading = false;
    }
  }

  // Load product categories
  loadCategories(): void {
    this.chService.getProductCategories().subscribe({
      next: (categories) => {
        console.log('🏷️ Categories received:', categories);
        console.log('🏷️ Is categories array?', Array.isArray(categories));
        console.log('🏷️ Categories type:', typeof categories);
        console.log('🏷️ Categories length:', categories?.length);
        
        // Ensure we have a proper array
        if (Array.isArray(categories)) {
          this.categories = categories;
          console.log('✅ Categories array set successfully:', this.categories);
        } else {
          console.warn('⚠️ Categories is not an array, initializing empty array');
          this.categories = [];
        }
        
        console.log('🏷️ Final categories for dropdown:', this.categories);
        console.log('🏷️ Categories loaded:', this.categories);
      },
      error: (error) => {
        console.error('❌ Error loading categories:', error);
        this.categories = []; // Ensure we have an empty array on error
      }
    });
  }

  // Filter products by category (with fallback to client-side filtering)
  filterByCategory(category: string): void {
    this.selectedCategory = category;
    console.log(`🔍 Filtering by category: "${category}"`);
    
    if (category === 'all') {
      console.log('🔄 Loading all products...');
      this.loadProducts();
    } else {
      this.loading = true;
      console.log(`🔄 Starting to filter products by category: "${category}"`);
      console.log(`🔄 Available categories:`, this.categories.map(c => `${c.id}: ${c.name}`));
      
      // First try the service method
      this.chService.getProductsByCategory(category).subscribe({
        next: (products: any) => {
          console.log(`🔍 Service returned products for category "${category}":`, products);
          
          // Ensure we have a proper array
          if (Array.isArray(products)) {
            this.products = products;
          } else {
            console.warn('⚠️ Products is not an array, initializing empty array');
            this.products = [];
          }
          
          this.loading = false;
          console.log(`✅ Found ${this.products.length} products in "${category}" category using service method`);
          
          // If no products found using service, try client-side filtering as fallback
          if (this.products.length === 0) {
            console.log(`🔄 No products found via service, trying client-side filtering...`);
            this.filterProductsClientSide(category);
          }
        },
        error: (error) => {
          console.error('❌ Error filtering products via service, trying client-side filtering:', error);
          this.filterProductsClientSide(category);
        }
      });
    }
  }

  // Client-side filtering fallback method
  private filterProductsClientSide(categoryName: string): void {
    console.log(`🔄 Filtering products client-side for category: "${categoryName}"`);
    
    this.chService.getProducts().subscribe({
      next: (allProducts) => {
        console.log(`📋 Got ${allProducts.length} total products for client-side filtering`);
        
        // Find the category ID first
        const category = this.categories.find(cat => 
          cat.name && cat.name.toLowerCase() === categoryName.toLowerCase()
        );
        
        if (category) {
          console.log(`🎯 Found category: ID ${category.id}, Name: ${category.name}`);
          
          // Filter products by category ID
          const filteredProducts = allProducts.filter(product => 
            product.productCategoryId === category.id
          );
          
          console.log(`✅ Client-side filtering found ${filteredProducts.length} products`);
          console.log(`📋 Filtered products:`, filteredProducts.map(p => `ID: ${p.id}, Name: ${p.name}, CategoryID: ${p.productCategoryId}`));
          
          this.products = filteredProducts;
        } else {
          console.warn(`⚠️ Category "${categoryName}" not found for client-side filtering`);
          this.products = [];
        }
        
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error in client-side filtering:', error);
        this.products = [];
        this.loading = false;
      }
    });
  }

  // Search products
  searchProducts(term: string): void {
    this.searchTerm = term;
    
    if (term.trim() === '') {
      this.loadProducts();
      return;
    }

    console.log(`🔍 Searching for: ${term}`);
    this.loading = true;
    
    this.chService.searchProducts(term).subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
        console.log(`✅ Found ${products.length} products matching "${term}"`);
      },
      error: (error) => {
        console.error('❌ Error searching products:', error);
        this.loading = false;
      }
    });
  }

  // Get only in-stock products (show all since backend doesn't have inStock field)
  showInStockOnly(): void {
    console.log('📋 Showing all available products');
    this.loadAllProductsFromCategories(); // Show all products from all categories
  }

  // Get product by ID (example)
  viewProductDetails(productId: number): void {
    console.log(`👁️ Viewing product details for ID: ${productId}`);
    
    this.chService.getProduct(productId).subscribe({
      next: (product) => {
        if (product) {
          console.log('📋 Product details:', product);
          const categoryName = product.productCategory?.name || 'No category';
          alert(`Product Details:\n\nName: ${product.name}\nDescription: ${product.description || 'No description'}\nPrice: $${product.price}\nCategory: ${categoryName}\nCategory ID: ${product.productCategoryId}`);
        } else {
          console.log('❌ Product not found');
          alert('Product not found!');
        }
      },
      error: (error) => {
        console.error('❌ Error loading product details:', error);
        alert('Error loading product details. Please try again.');
      }
    });
  }

  // Reset filters
  resetFilters(): void {
    this.selectedCategory = 'all';
    this.searchTerm = '';
    this.loadAllProductsFromCategories(); // Use the new method to show all products
    console.log('🔄 Filters reset');
  }

  // Add to cart (placeholder method)
  addToCart(product: Product): void {
    console.log('🛒 Adding to cart:', product.name);
    alert(`Added "${product.name}" to cart!\nPrice: $${product.price}`);
  }

  // Handle category filter change
  onCategoryChange(event: Event): void {
    console.log('🎯 onCategoryChange method called!');
    console.log('🎯 Event:', event);
    console.log('🎯 Event target:', event.target);
    
    const target = event.target as HTMLSelectElement;
    const selectedCategoryName = target.value;
    
    console.log(`🔄 Category dropdown changed to: "${selectedCategoryName}"`);
    console.log(`🔄 Target value: "${target.value}"`);
    console.log(`🔄 Selected index: ${target.selectedIndex}`);
    
    // Reset to show all products
    if (selectedCategoryName === 'all') {
      console.log('🔄 Showing all products from all categories');
      this.selectedCategory = 'all';
      this.loading = true;
      
      // Get all products from all categories using the categories endpoint
      this.chService.getCategoriesWithProducts().subscribe({
        next: (categories: any[]) => {
          console.log('📋 Got all categories with products:', categories);
          
          // Extract all products from all categories
          let allProducts: any[] = [];
          categories.forEach(category => {
            if (category.products) {
              const categoryProducts = category.products.$values || category.products || [];
              console.log(`📋 Adding ${categoryProducts.length} products from category "${category.name}"`);
              allProducts = allProducts.concat(categoryProducts);
            }
          });
          
          console.log(`✅ Total products from all categories: ${allProducts.length}`);
          console.log('📋 All products:', allProducts.map((p: any) => `ID: ${p.id}, Name: ${p.name}, Category: ${p.productCategory?.name || 'Unknown'}`));
          
          this.products = allProducts;
          this.loading = false;
        },
        error: (error: any) => {
          console.error('❌ Error loading all products from categories:', error);
          this.products = [];
          this.loading = false;
        }
      });
      return;
    }
    
    // Filter by selected category using the service method to get categories with products
    this.selectedCategory = selectedCategoryName;
    this.loading = true;
    
    console.log(`🔍 Starting to filter products for category: "${selectedCategoryName}"`);
    console.log(`🔍 Available categories:`, this.categories);
    this.chService.getCategoriesWithProducts().subscribe({
      next: (categories: any[]) => {
        console.log(`📋 Got categories with products:`, categories);
        
        // Find the selected category by name
        const selectedCategory = categories.find((cat: any) => 
          cat.name && cat.name.toLowerCase() === selectedCategoryName.toLowerCase()
        );
        
        if (selectedCategory && selectedCategory.products) {
          console.log(`🎯 Found category: "${selectedCategory.name}" with products:`, selectedCategory.products);
          
          // Extract products from the category
          const categoryProducts = selectedCategory.products.$values || selectedCategory.products || [];
          console.log(`✅ Found ${categoryProducts.length} products in category "${selectedCategoryName}"`);
          console.log(`📋 Category products:`, categoryProducts.map((p: any) => `ID: ${p.id}, Name: ${p.name}`));
          
          this.products = categoryProducts;
          
          // Show message if no products found
          if (categoryProducts.length === 0) {
            console.warn(`⚠️ No products found for category "${selectedCategoryName}"`);
          }
        } else {
          console.error(`❌ Category "${selectedCategoryName}" not found or has no products`);
          console.error(`❌ Available categories:`, categories.map((c: any) => `${c.id}: ${c.name} (${c.products?.$values?.length || c.products?.length || 0} products)`));
          this.products = [];
        }
        
        this.loading = false;
      },
      error: (error: any) => {
        console.error('❌ Error loading categories with products:', error);
        this.products = [];
        this.loading = false;
      }
    });
  }

  // ==================== DEBUG METHODS ====================

  // Test dropdown functionality
  testDropdown(): void {
    console.log('🧪 Test button clicked!');
    console.log('🧪 Current categories:', this.categories);
    console.log('🧪 Categories length:', this.categories.length);
    console.log('🧪 Selected category:', this.selectedCategory);
    
    // Manually trigger category change
    if (this.categories.length > 0) {
      const firstCategory = this.categories[0].name;
      console.log(`🧪 Manually filtering by first category: ${firstCategory}`);
      this.onCategoryChange({ target: { value: firstCategory } } as any);
    } else {
      console.log('🧪 No categories available for testing');
    }
  }

  // Log current categories
  logCategories(): void {
    console.log('📋 Current categories state:');
    console.log('📋 Categories array:', this.categories);
    console.log('📋 Categories count:', this.categories.length);
    console.log('📋 Is array:', Array.isArray(this.categories));
    this.categories.forEach((cat, index) => {
      console.log(`📋 Category ${index}: ID=${cat.id}, Name="${cat.name}"`);
    });
  }

  
}
