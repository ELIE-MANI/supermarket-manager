import { useEffect, useState } from "react";

import {
    getProducts,
    type Product,
} from "./api/products.api";

function App() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadProducts() {
            try {
                const data = await getProducts();

                setProducts(data);
            } catch (error) {
                console.error(error);

                setError("Failed to load products.");
            } finally {
                setLoading(false);
            }
        }

        loadProducts();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold">
                Supermarket Manager
            </h1>

            {loading && (
                <p className="mt-4 text-gray-600">
                    Loading products...
                </p>
            )}

            {error && (
                <p className="mt-4 text-red-600">
                    {error}
                </p>
            )}

            {!loading && !error && (
                <div className="mt-6">
                    <p className="font-medium">
                        API connection successful.
                    </p>

                    <p className="mt-2 text-gray-600">
                        Products found: {products.length}
                    </p>
                </div>
            )}
        </div>
    );
}

export default App;