import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    return (
        <li className="card rounded-lg p-4 shadow bg-white">
            <h3>{fabric.name}</h3>
            <p>{formatPrice(fabric.price)}</p>
            <span>{fabric.status}</span>
            {!fabric.inStock && <span className="ml-2 text-red-600 font-semibold">Sold out</span>}
            <div>
                <button type="button" disabled={!fabric.inStock} onClick={() => onAdd(fabric)}>
                    Add to basket
                </button>
                <button type="button" aria-label={"Delete " + fabric.name} onClick={() => onDelete(fabric)}>
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fabric, setFabric] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            setLoading(true);
            setError("");
            try {
                const data = await api.getFabric();
                setFabric(data);
            } catch (err) {
                setError("Could not load fabrics");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [api]);

    function addToBasket(item) {
        setBasket((prev) => {
            const existing = prev.find((line) => line.fabric._id === item._id);
            if (existing) {
                return prev.map((line) =>
                    line.fabric._id === item._id
                        ? { ...line, yards: line.yards + 1 }
                        : line
                );
            }
            return [...prev, { fabric: item, yards: 1 }];
        });
    }

    async function addFabric(event) {
        event.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) return;
        const created = await api.addFabric({ name: trimmed, price: Number(price) });
        setFabric((prev) => [created, ...prev]);
        setName("");
        setPrice("");
    }

    async function deleteFabric(item) {
        await api.removeFabric(item._id);
        setFabric((prev) => prev.filter((f) => f._id !== item._id));
        setBasket((prev) => prev.filter((line) => line.fabric._id !== item._id));
    }

    const visible = filterFabric(fabric, search);

    return (
        <div>
            <h1>Kumasi Fabric Market</h1>

            <form onSubmit={addFabric}>
                <label htmlFor="fabric-name">Fabric name</label>
                <input id="fabric-name" value={name} onChange={(e) => setName(e.target.value)} />
                <label htmlFor="fabric-price">Price</label>
                <input id="fabric-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                <button type="submit">Add fabric</button>
            </form>

            <div>
                <label htmlFor="search">Search fabrics</label>
                <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {error && <p role="alert">{error}</p>}
            {loading && <p>Loading...</p>}
            {!loading && !error && visible.length === 0 && <p>No fabrics match your search.</p>}

            <ul id="fabric" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visible.map((item) => (
                    <FabricCard key={item._id} fabric={item} onAdd={addToBasket} onDelete={deleteFabric} />
                ))}
            </ul>

            <section id="basket">
                <h2>Your basket</h2>
                {basket.length === 0 ? (
                    <p>Your basket is empty.</p>
                ) : (
                    <ul>
                        {basket.map((line) => (
                            <li key={line.fabric._id}>
                                {line.fabric.name} x {line.yards} yd
                            </li>
                        ))}
                    </ul>
                )}
                <p>Total: {formatPrice(basketTotal(basket))}</p>
                <button type="button" onClick={() => setBasket([])}>
                    Clear basket
                </button>
            </section>
        </div>
    );
}
// End of App component
