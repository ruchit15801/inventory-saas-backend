const Tenant = require('../models/Tenant');
const User = require('../models/User');
const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const Supplier = require('../models/Supplier');
const Order = require('../models/Order');
const StockMovement = require('../models/StockMovement');
const PurchaseOrder = require('../models/PurchaseOrder');

const seedData = async () => {
    try {
        const existingTenants = await Tenant.countDocuments();
        if (existingTenants > 0) {
            console.log('✅ Database already has data. Skipping seed.');
            return;
        }

        console.log('🌱 Starting seed process...');

        const tenant1 = await Tenant.create({
            name: 'Acme Corporation',
            domain: 'acme',
        });

        const tenant2 = await Tenant.create({
            name: 'Tech Solutions Inc',
            domain: 'techsolutions',
        });

        console.log('✅ Created tenants');

        const owner1 = await User.create({
            name: 'John Owner',
            email: 'owner1@acme.com',
            password: 'password123',
            role: 'Owner',
            tenantId: tenant1._id,
        });

        const manager1 = await User.create({
            name: 'Jane Manager',
            email: 'manager1@acme.com',
            password: 'password123',
            role: 'Manager',
            tenantId: tenant1._id,
        });

        const staff1 = await User.create({
            name: 'Bob Staff',
            email: 'staff1@acme.com',
            password: 'password123',
            role: 'Staff',
            tenantId: tenant1._id,
        });

        const owner2 = await User.create({
            name: 'Alice Owner',
            email: 'owner2@techsolutions.com',
            password: 'password123',
            role: 'Owner',
            tenantId: tenant2._id,
        });

        const manager2 = await User.create({
            name: 'Charlie Manager',
            email: 'manager2@techsolutions.com',
            password: 'password123',
            role: 'Manager',
            tenantId: tenant2._id,
        });

        console.log('✅ Created users');

        const product1 = await Product.create({
            name: 'T-Shirt',
            description: 'Cotton T-Shirt',
            category: 'Apparel',
            tenantId: tenant1._id,
        });

        const product2 = await Product.create({
            name: 'Jeans',
            description: 'Denim Jeans',
            category: 'Apparel',
            tenantId: tenant1._id,
        });

        const product4 = await Product.create({
            name: 'Shoes',
            description: 'Running Shoes',
            category: 'Footwear',
            tenantId: tenant1._id,
        });

        const product5 = await Product.create({
            name: 'Jacket',
            description: 'Winter Jacket',
            category: 'Apparel',
            tenantId: tenant1._id,
        });

        const variant1 = await ProductVariant.create({
            productId: product1._id,
            sku: 'TSHIRT-S-RED',
            attributes: { size: 'S', color: 'Red' },
            stock: 43,
            price: 19.99,
            minimumStock: 10,
            tenantId: tenant1._id,
        });

        const variant2 = await ProductVariant.create({
            productId: product1._id,
            sku: 'TSHIRT-M-BLUE',
            attributes: { size: 'M', color: 'Blue' },
            stock: 28,
            price: 19.99,
            minimumStock: 10,
            tenantId: tenant1._id,
        });

        const variant3 = await ProductVariant.create({
            productId: product1._id,
            sku: 'TSHIRT-L-BLACK',
            attributes: { size: 'L', color: 'Black' },
            stock: 6,
            price: 19.99,
            minimumStock: 10,
            tenantId: tenant1._id,
        });

        const variant4 = await ProductVariant.create({
            productId: product2._id,
            sku: 'JEANS-32-BLUE',
            attributes: { size: '32', color: 'Blue' },
            stock: 23,
            price: 49.99,
            minimumStock: 5,
            tenantId: tenant1._id,
        });

        const variant6 = await ProductVariant.create({
            productId: product4._id,
            sku: 'SHOES-8-BLACK',
            attributes: { size: '8', color: 'Black' },
            stock: 17,
            price: 79.99,
            minimumStock: 5,
            tenantId: tenant1._id,
        });

        const variant7 = await ProductVariant.create({
            productId: product4._id,
            sku: 'SHOES-9-WHITE',
            attributes: { size: '9', color: 'White' },
            stock: 15,
            price: 79.99,
            minimumStock: 5,
            tenantId: tenant1._id,
        });

        const variant8 = await ProductVariant.create({
            productId: product5._id,
            sku: 'JACKET-M-BLUE',
            attributes: { size: 'M', color: 'Blue' },
            stock: 12,
            price: 89.99,
            minimumStock: 3,
            tenantId: tenant1._id,
        });

        const product3 = await Product.create({
            name: 'Laptop',
            description: 'Gaming Laptop',
            category: 'Electronics',
            tenantId: tenant2._id,
        });

        const product6 = await Product.create({
            name: 'Mouse',
            description: 'Wireless Mouse',
            category: 'Electronics',
            tenantId: tenant2._id,
        });

        const product7 = await Product.create({
            name: 'Keyboard',
            description: 'Mechanical Keyboard',
            category: 'Electronics',
            tenantId: tenant2._id,
        });

        const variant5 = await ProductVariant.create({
            productId: product3._id,
            sku: 'LAPTOP-16GB-512GB',
            attributes: { ram: '16GB', storage: '512GB' },
            stock: 14,
            price: 1299.99,
            minimumStock: 5,
            tenantId: tenant2._id,
        });

        const variant9 = await ProductVariant.create({
            productId: product6._id,
            sku: 'MOUSE-WIRELESS-BLACK',
            attributes: { type: 'Wireless', color: 'Black' },
            stock: 40,
            price: 29.99,
            minimumStock: 10,
            tenantId: tenant2._id,
        });

        const variant10 = await ProductVariant.create({
            productId: product7._id,
            sku: 'KEYBOARD-MECH-BLACK',
            attributes: { type: 'Mechanical', color: 'Black' },
            stock: 30,
            price: 99.99,
            minimumStock: 5,
            tenantId: tenant2._id,
        });

        console.log('✅ Created products and variants');

        const supplier1 = await Supplier.create({
            name: 'Textile Supplier Co',
            contactName: 'Mike Supplier',
            email: 'mike@textilesupplier.com',
            phone: '555-0101',
            address: '123 Supplier St',
            tenantId: tenant1._id,
        });

        const supplier3 = await Supplier.create({
            name: 'Fashion Wholesale',
            contactName: 'Lisa Fashion',
            email: 'lisa@fashion.com',
            phone: '555-0102',
            address: '789 Fashion Ave',
            tenantId: tenant1._id,
        });

        const supplier4 = await Supplier.create({
            name: 'Footwear Distributors',
            contactName: 'Tom Shoes',
            email: 'tom@footwear.com',
            phone: '555-0103',
            address: '321 Shoe Street',
            tenantId: tenant1._id,
        });

        const supplier2 = await Supplier.create({
            name: 'Electronics Wholesale',
            contactName: 'Sarah Electronics',
            email: 'sarah@electronics.com',
            phone: '555-0202',
            address: '456 Electronics Ave',
            tenantId: tenant2._id,
        });

        const supplier5 = await Supplier.create({
            name: 'Tech Components Ltd',
            contactName: 'David Tech',
            email: 'david@techcomponents.com',
            phone: '555-0203',
            address: '789 Tech Boulevard',
            tenantId: tenant2._id,
        });

        console.log('✅ Created suppliers');

        const now = new Date();

        const order1 = await Order.create({
            orderNumber: 'ORD-001',
            items: [
                { variantId: variant1._id, quantity: 2, price: 19.99, fulfilledQuantity: 2 },
                { variantId: variant2._id, quantity: 1, price: 19.99, fulfilledQuantity: 1 },
            ],
            totalAmount: 59.97,
            status: 'Fulfilled',
            customerName: 'Customer One',
            customerEmail: 'customer1@example.com',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        });

        const order2 = await Order.create({
            orderNumber: 'ORD-002',
            items: [{ variantId: variant3._id, quantity: 1, price: 19.99, fulfilledQuantity: 0 }],
            totalAmount: 19.99,
            status: 'Pending',
            customerName: 'Customer Two',
            customerEmail: 'customer2@example.com',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        });

        const order3 = await Order.create({
            orderNumber: 'ORD-003',
            items: [
                { variantId: variant1._id, quantity: 5, price: 19.99, fulfilledQuantity: 5 },
            ],
            totalAmount: 99.95,
            status: 'Fulfilled',
            customerName: 'Customer Three',
            customerEmail: 'customer3@example.com',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        });

        const order4 = await Order.create({
            orderNumber: 'ORD-004',
            items: [
                { variantId: variant4._id, quantity: 2, price: 49.99, fulfilledQuantity: 2 },
            ],
            totalAmount: 99.98,
            status: 'Fulfilled',
            customerName: 'Customer Four',
            customerEmail: 'customer4@example.com',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        });

        const order5 = await Order.create({
            orderNumber: 'ORD-005',
            items: [
                { variantId: variant6._id, quantity: 3, price: 79.99, fulfilledQuantity: 3 },
            ],
            totalAmount: 239.97,
            status: 'Fulfilled',
            customerName: 'Customer Five',
            customerEmail: 'customer5@example.com',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        });

        const order6 = await Order.create({
            orderNumber: 'ORD-006',
            items: [
                { variantId: variant2._id, quantity: 4, price: 19.99, fulfilledQuantity: 2 },
            ],
            totalAmount: 79.96,
            status: 'Partially Fulfilled',
            customerName: 'Customer Six',
            customerEmail: 'customer6@example.com',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        });

        const order7 = await Order.create({
            orderNumber: 'ORD-007',
            items: [
                { variantId: variant5._id, quantity: 1, price: 1299.99, fulfilledQuantity: 1 },
            ],
            totalAmount: 1299.99,
            status: 'Fulfilled',
            customerName: 'Customer Seven',
            customerEmail: 'customer7@example.com',
            tenantId: tenant2._id,
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        });

        const order8 = await Order.create({
            orderNumber: 'ORD-008',
            items: [
                { variantId: variant9._id, quantity: 10, price: 29.99, fulfilledQuantity: 10 },
            ],
            totalAmount: 299.90,
            status: 'Fulfilled',
            customerName: 'Customer Eight',
            customerEmail: 'customer8@example.com',
            tenantId: tenant2._id,
            createdAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
        });

        console.log('✅ Created orders');

        const po1 = await PurchaseOrder.create({
            supplierId: supplier1._id,
            status: 'Draft',
            items: [
                {
                    variantId: variant1._id,
                    quantity: 100,
                    expectedPrice: 15.00,
                    receivedQuantity: 0,
                },
            ],
            totalAmount: 1500.00,
            notes: 'Initial stock order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        });

        const po2 = await PurchaseOrder.create({
            supplierId: supplier3._id,
            status: 'Confirmed',
            items: [
                {
                    variantId: variant2._id,
                    quantity: 50,
                    expectedPrice: 16.00,
                    receivedQuantity: 0,
                },
            ],
            totalAmount: 800.00,
            notes: 'Pending delivery',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        });

        const po3 = await PurchaseOrder.create({
            supplierId: supplier4._id,
            status: 'Received',
            items: [
                {
                    variantId: variant6._id,
                    quantity: 30,
                    expectedPrice: 60.00,
                    receivedQuantity: 30,
                    actualPrice: 60.00,
                },
            ],
            totalAmount: 1800.00,
            notes: 'Fully received',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        });

        const po4 = await PurchaseOrder.create({
            supplierId: supplier1._id,
            status: 'Sent',
            items: [
                {
                    variantId: variant8._id,
                    quantity: 20,
                    expectedPrice: 70.00,
                    receivedQuantity: 0,
                },
            ],
            totalAmount: 1400.00,
            notes: 'Awaiting confirmation',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        });

        const po5 = await PurchaseOrder.create({
            supplierId: supplier2._id,
            status: 'Confirmed',
            items: [
                {
                    variantId: variant5._id,
                    quantity: 10,
                    expectedPrice: 1200.00,
                    receivedQuantity: 0,
                },
            ],
            totalAmount: 12000.00,
            notes: 'High priority order',
            tenantId: tenant2._id,
            createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
        });

        console.log('✅ Created purchase orders');

        await StockMovement.create({
            variantId: variant1._id,
            type: 'purchase',
            quantity: 50,
            beforeStock: 0,
            afterStock: 50,
            referenceId: po3._id,
            referenceType: 'PurchaseOrder',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant2._id,
            type: 'purchase',
            quantity: 30,
            beforeStock: 0,
            afterStock: 30,
            referenceId: po3._id,
            referenceType: 'PurchaseOrder',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant1._id,
            type: 'sale',
            quantity: 2,
            beforeStock: 50,
            afterStock: 48,
            referenceId: order1._id,
            referenceType: 'Order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant1._id,
            type: 'sale',
            quantity: 5,
            beforeStock: 48,
            afterStock: 43,
            referenceId: order3._id,
            referenceType: 'Order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant4._id,
            type: 'sale',
            quantity: 2,
            beforeStock: 25,
            afterStock: 23,
            referenceId: order4._id,
            referenceType: 'Order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant6._id,
            type: 'sale',
            quantity: 3,
            beforeStock: 20,
            afterStock: 17,
            referenceId: order5._id,
            referenceType: 'Order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant2._id,
            type: 'sale',
            quantity: 2,
            beforeStock: 30,
            afterStock: 28,
            referenceId: order6._id,
            referenceType: 'Order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant3._id,
            type: 'return',
            quantity: 1,
            beforeStock: 5,
            afterStock: 6,
            referenceId: order2._id,
            referenceType: 'Order',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant7._id,
            type: 'adjustment',
            quantity: 15,
            beforeStock: 0,
            afterStock: 15,
            referenceType: 'Adjustment',
            notes: 'Initial stock adjustment',
            tenantId: tenant1._id,
            createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant5._id,
            type: 'sale',
            quantity: 1,
            beforeStock: 15,
            afterStock: 14,
            referenceId: order7._id,
            referenceType: 'Order',
            tenantId: tenant2._id,
            createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        });

        await StockMovement.create({
            variantId: variant9._id,
            type: 'sale',
            quantity: 10,
            beforeStock: 50,
            afterStock: 40,
            referenceId: order8._id,
            referenceType: 'Order',
            tenantId: tenant2._id,
            createdAt: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
        });

        console.log('✅ Created stock movements');

        console.log('\n========================================');
        console.log('✅ Seed data created successfully!');
        console.log('========================================\n');

        console.log('📋 LOGIN CREDENTIALS:\n');

        console.log('🏢 Tenant 1: Acme Corporation');
        console.log('   ──────────────────────────────');
        console.log('   👤 Owner:   owner1@acme.com');
        console.log('   🔑 Password: password123');
        console.log('');
        console.log('   👤 Manager: manager1@acme.com');
        console.log('   🔑 Password: password123');
        console.log('');
        console.log('   👤 Staff:   staff1@acme.com');
        console.log('   🔑 Password: password123');
        console.log('');

        console.log('🏢 Tenant 2: Tech Solutions Inc');
        console.log('   ──────────────────────────────');
        console.log('   👤 Owner:   owner2@techsolutions.com');
        console.log('   🔑 Password: password123');
        console.log('');
        console.log('   👤 Manager: manager2@techsolutions.com');
        console.log('   🔑 Password: password123');
        console.log('');

        console.log('========================================\n');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        throw error;
    }
};

module.exports = seedData;
