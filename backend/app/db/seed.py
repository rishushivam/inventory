from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.db.database import SessionLocal
from app.models.category import Category
from app.models.product import Product
from app.models.supplier import Supplier
from app.models.user import User
from app.models.warehouse import Warehouse


def seed_admin(db: Session) -> None:
    admin = db.query(User).filter(User.email == "admin@example.com").first()
    if admin:
        return

    db.add(
        User(
            name="Admin User",
            email="admin@example.com",
            password_hash=get_password_hash("admin123"),
            role="ADMIN",
            is_active=True,
        )
    )


def seed_categories(db: Session) -> dict[str, Category]:
    data = [
        ("Electronics", "Electronic devices and accessories"),
        ("Office Supplies", "Office consumables and supplies"),
        ("Furniture", "Office furniture and fixtures"),
    ]
    categories: dict[str, Category] = {}
    for name, description in data:
        category = db.query(Category).filter(Category.name == name).first()
        if not category:
            category = Category(name=name, description=description)
            db.add(category)
            db.flush()
        categories[name] = category
    return categories


def seed_suppliers(db: Session) -> dict[str, Supplier]:
    data = [
        ("Tech Distributors Ltd", "Amit Sharma", "sales@techdistributors.example", "9876543210", "Delhi"),
        ("OfficeMart Supplies", "Priya Mehta", "orders@officemart.example", "9876543211", "Mumbai"),
        ("Global Furniture Co", "Rahul Verma", "contact@globalfurniture.example", "9876543212", "Bengaluru"),
    ]
    suppliers: dict[str, Supplier] = {}
    for name, contact_person, email, phone, address in data:
        supplier = db.query(Supplier).filter(Supplier.name == name).first()
        if not supplier:
            supplier = Supplier(
                name=name,
                contact_person=contact_person,
                email=email,
                phone=phone,
                address=address,
            )
            db.add(supplier)
            db.flush()
        suppliers[name] = supplier
    return suppliers


def seed_warehouses(db: Session) -> dict[str, Warehouse]:
    data = [
        ("Main Warehouse", "MAIN", "Main Warehouse"),
        ("Delhi Warehouse", "DEL", "Delhi"),
        ("Mumbai Warehouse", "MUM", "Mumbai"),
    ]
    warehouses: dict[str, Warehouse] = {}
    for name, code, location in data:
        warehouse = db.query(Warehouse).filter(Warehouse.code == code).first()
        if not warehouse:
            warehouse = Warehouse(name=name, code=code, location=location)
            db.add(warehouse)
            db.flush()
        warehouses[code] = warehouse
    return warehouses


def seed_products(
    db: Session,
    categories: dict[str, Category],
    suppliers: dict[str, Supplier],
    warehouses: dict[str, Warehouse],
) -> None:
    products = [
        {
            "sku": "SKU-001",
            "name": "Laptop",
            "description": "Business laptop",
            "category": "Electronics",
            "supplier": "Tech Distributors Ltd",
            "warehouse": "MAIN",
            "unit_price": Decimal("50000.00"),
            "quantity": 15,
            "reorder_level": 5,
        },
        {
            "sku": "SKU-002",
            "name": "Keyboard",
            "description": "USB keyboard",
            "category": "Electronics",
            "supplier": "Tech Distributors Ltd",
            "warehouse": "DEL",
            "unit_price": Decimal("1200.00"),
            "quantity": 8,
            "reorder_level": 10,
        },
        {
            "sku": "SKU-003",
            "name": "Office Chair",
            "description": "Ergonomic office chair",
            "category": "Furniture",
            "supplier": "Global Furniture Co",
            "warehouse": "MUM",
            "unit_price": Decimal("6500.00"),
            "quantity": 20,
            "reorder_level": 5,
        },
        {
            "sku": "SKU-004",
            "name": "Printer Paper",
            "description": "A4 printer paper ream",
            "category": "Office Supplies",
            "supplier": "OfficeMart Supplies",
            "warehouse": "MAIN",
            "unit_price": Decimal("350.00"),
            "quantity": 4,
            "reorder_level": 15,
        },
    ]

    for item in products:
        product = db.query(Product).filter(Product.sku == item["sku"]).first()
        if product:
            continue

        db.add(
            Product(
                sku=item["sku"],
                name=item["name"],
                description=item["description"],
                category_id=categories[item["category"]].id,
                supplier_id=suppliers[item["supplier"]].id,
                warehouse_id=warehouses[item["warehouse"]].id,
                unit_price=item["unit_price"],
                quantity=item["quantity"],
                reorder_level=item["reorder_level"],
                is_active=True,
            )
        )


def run_seed() -> None:
    db = SessionLocal()
    try:
        seed_admin(db)
        categories = seed_categories(db)
        suppliers = seed_suppliers(db)
        warehouses = seed_warehouses(db)
        seed_products(db, categories, suppliers, warehouses)
        db.commit()
        print("Seed data inserted successfully.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
