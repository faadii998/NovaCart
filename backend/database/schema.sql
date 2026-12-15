CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  description TEXT DEFAULT '',
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  image_url TEXT DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS carts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart_items (
  id SERIAL PRIMARY KEY,
  cart_id INTEGER NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  UNIQUE(cart_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total NUMERIC(10,2) NOT NULL,
  payment_method VARCHAR(40) NOT NULL DEFAULT 'mock',
  payment_status VARCHAR(40) NOT NULL DEFAULT 'paid',
  status VARCHAR(40) NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name VARCHAR(160) NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL,
  quantity INTEGER NOT NULL
);

INSERT INTO categories(name) VALUES
 ('Electronics'), ('Fashion'), ('Home & Living'), ('Accessories')
ON CONFLICT (name) DO NOTHING;

INSERT INTO products(name, description, price, image_url, stock, category_id)
SELECT v.name, v.description, v.price, v.image_url, v.stock, c.id
FROM (VALUES
 ('Wireless Headphones','Immersive sound with comfortable all-day fit.',8499,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700',18,'Electronics'),
 ('Minimal Smart Watch','A clean everyday smartwatch with activity tracking.',12999,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',12,'Electronics'),
 ('Everyday Sneakers','Versatile sneakers made for daily comfort.',6999,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',25,'Fashion'),
 ('Classic Backpack','A practical backpack for work, study and travel.',4599,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700',20,'Accessories'),
 ('Ceramic Table Lamp','Warm ambient lighting for a calm space.',5299,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700',9,'Home & Living'),
 ('Desk Organizer','Keep your workspace simple and organized.',1899,'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700',30,'Home & Living'),
 ('Sunglasses','Modern frame with a timeless silhouette.',3299,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700',14,'Accessories'),
 ('Portable Speaker','Compact wireless speaker for music anywhere.',5799,'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700',16,'Electronics')
) AS v(name,description,price,image_url,stock,category)
JOIN categories c ON c.name = v.category
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.name = v.name);
