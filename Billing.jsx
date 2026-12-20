import { useState, useEffect } from "react";
import request from "./api";
import PageHeader from "./PageHeader";
import Modal from "./Modal";
import { rs } from "./utils";

// SCREEN 5: Billing POS
function Billing({ user }) {

    const [parts, setParts] = useState([]);
    const [taxRate, setTaxRate] = useState(0);

    // Customer & vehicle info
    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");
    const [vehicle, setVehicle] = useState("");
    const [regNo, setRegNo] = useState("");

    // Invoice items
    const [selectedPart, setSelectedPart] = useState("");
    const [qty, setQty] = useState(1);
    const [items, setItems] = useState([]);

    // Payment
    const [discount, setDiscount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState("Cash");

    // Saved invoice (shown as receipt)
    const [receipt, setReceipt] = useState(null);

    const getParts = () => {
        request("/parts/getAll")
            .then((data) => setParts(data))
            .catch((error) => alert("Error fetching parts: " + error.message));
    };

    useEffect(() => {
        getParts();
        request("/settings/get")
            .then((data) => setTaxRate(data.taxRate))
            .catch(() => { });
    }, []);

    // ADD PART TO INVOICE
    const addItem = () => {

        const part = parts.find((p) => p._id === selectedPart);

        if (!part) {
            alert("Please select a part");
            return;
        }

        const already = items.find((i) => i.part === part._id);
        const newQty = Number(qty) + (already ? already.qty : 0);

        if (newQty > part.stockQty) {
            alert("Only " + part.stockQty + " in stock for " + part.name);
            return;
        }

        if (already) {
            setItems(items.map((i) => i.part === part._id ? { ...i, qty: newQty } : i));
        } else {
            setItems([...items, { part: part._id, name: part.name, qty: Number(qty), price: part.sellingPrice }]);
        }

        setSelectedPart("");
        setQty(1);
    };

    const removeItem = (id) => {
        setItems(items.filter((i) => i.part !== id));
    };

    // Totals
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const discountAmount = Number(discount) || 0;
    const tax = Math.round(((subtotal - discountAmount) * taxRate) / 100);
    const total = subtotal - discountAmount + tax;

    // SAVE INVOICE
    const completeSale = async (sendWhatsApp) => {

        if (!customerName) {
            alert("Please enter customer name");
            return;
        }

        try {
            const invoice = await request("/invoices/add", "POST", {
                customerName, phone, vehicle, regNo,
                items: items.map((i) => ({ part: i.part, qty: i.qty })),
                discount: discountAmount,
                taxRate,
                paymentMethod
            });

            setReceipt(invoice);

            // WhatsApp receipt
            if (sendWhatsApp) {
                let number = phone.replace(/\D/g, "");
                if (number.startsWith("0")) {
                    number = "92" + number.slice(1);
                }
                const message =
                    "Parts-Ledger Receipt " + invoice.invoiceNo + "\n" +
                    invoice.items.map((i) => i.name + " x" + i.qty + " = " + rs(i.price * i.qty)).join("\n") +
                    "\nTotal: " + rs(invoice.total) + "\nThank you for shopping with us!";
                const url = "https://web.whatsapp.com/send?phone=" + number + "&text=" + encodeURIComponent(message);
                window.open(url, "_blank");
            }

            // Clear form and refresh stock
            setCustomerName(""); setPhone(""); setVehicle(""); setRegNo("");
            setItems([]); setDiscount(0); setPaymentMethod("Cash");
            getParts();

        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div>
            <PageHeader title="Billing POS" subtitle="Create invoices, manage cart items, and process payments." user={user} />

            <div className="billing-grid">

                {/* LEFT SIDE */}
                <div>
                    <div className="card">
                        <h3>Customer & Vehicle Info</h3>
                        <div className="form-grid">
                            <label>Name
                                <input value={customerName} onChange={(e) => setCustomerName(e.target.value.replace(/[^A-Za-z\s]/g, ""))} placeholder=" Enter Customer Name" />
                            </label>
                            <label>Phone
                                <input
                                    value={phone}
                                    onChange={(e) => {
                                        const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
                                        const formatted = digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
                                        setPhone(formatted);
                                    }}
                                    placeholder="Enter Customer Phone Number"
                                    maxLength={12}
                                />
                            </label>

                            <label>Vehicle Model
                                <input
                                    value={vehicle}
                                    onChange={(e) => {
                                        const raw = e.target.value.replace(/[^A-Za-z0-9\s]/g, "");
                                        const letters = raw.match(/^[A-Za-z\s]*/)[0];
                                        const digits = raw.slice(letters.length).replace(/\D/g, "").slice(0, 4);
                                        const formatted = digits ? `${letters.trimEnd()}-${digits}` : letters;
                                        setVehicle(formatted);
                                    }}
                                    placeholder="e.g. Toyota Corolla-2021"
                                />
                            </label>

                            <label>Registration No
                                <input
                                    value={regNo}
                                    onChange={(e) => {
                                        const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
                                        const letters = raw.match(/^[A-Z]{0,3}/)[0];
                                        const digits = raw.slice(letters.length).replace(/[^0-9]/g, "").slice(0, 4);
                                        const formatted = digits ? `${letters}-${digits}` : letters;
                                        setRegNo(formatted);
                                    }}
                                    placeholder="e.g. ABC-1234"
                                    maxLength={8}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="card">
                        <h3>Add Parts to Invoice</h3>
                        <div className="add-row">
                            <select value={selectedPart} onChange={(e) => setSelectedPart(e.target.value)}>
                                <option value="">Select a part...</option>
                                {parts.map((p) => (
                                    <option key={p._id} value={p._id} disabled={p.stockQty === 0}>
                                        {p.sku} - {p.name} ({rs(p.sellingPrice)}) • stock {p.stockQty}
                                    </option>
                                ))}
                            </select>
                            <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
                            <button className="btn blue" onClick={addItem}>+ Add Item</button>
                        </div>

                        <table>
                            <thead>
                                <tr><th>#</th><th>Item Name</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={item.part}>
                                        <td>{index + 1}</td>
                                        <td>{item.name}</td>
                                        <td>{item.qty}</td>
                                        <td>{rs(item.price)}</td>
                                        <td>{rs(item.price * item.qty)}</td>
                                        <td><button className="icon-btn danger" onClick={() => removeItem(item.part)}>🗑</button></td>
                                    </tr>
                                ))}
                                {items.length === 0 && (
                                    <tr><td colSpan="6" className="empty">No items added yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <p className="note">✔ Stock will be automatically updated after billing.</p>
                </div>

                {/* RIGHT SIDE */}
                <div className="card summary">
                    <h3>Payment Summary</h3>

                    <div className="sum-row"><span>Subtotal</span><strong>{rs(subtotal)}</strong></div>
                    <div className="sum-row">
                        <span>Discount (Rs.)</span>
                        <input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
                    </div>
                    <div className="sum-row"><span>Sales Tax ({taxRate}%)</span><strong>{rs(tax)}</strong></div>

                    <div className="grand">
                        <small>Grand Total</small>
                        <h2>{rs(total)}</h2>
                    </div>

                    <h3>Payment Method</h3>
                    <div className="pay-methods">
                        {["Cash", "Online", "Bank", "Credit"].map((m) => (
                            <label key={m} className={paymentMethod === m ? "pay active" : "pay"}>
                                <input type="radio" name="pay" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                                {m}
                            </label>
                        ))}
                    </div>

                    <button className="btn green full" disabled={items.length === 0} onClick={() => completeSale(false)}>
                        Print Receipt & Complete
                    </button>
                    <button className="btn whatsapp full" disabled={items.length === 0 || !phone} onClick={() => completeSale(true)}>
                        Send Receipt on WhatsApp
                    </button>
                </div>
            </div>

            {receipt && (
                <Modal title="Receipt" onClose={() => setReceipt(null)}>
                    <div className="receipt">
                        <h3>Parts-Ledger</h3>
                        <p>{receipt.invoiceNo} • {new Date(receipt.createdAt).toLocaleString()}</p>
                        <p>{receipt.customerName} {receipt.phone && "• " + receipt.phone}</p>
                        <p>{receipt.vehicle} {receipt.regNo && "(" + receipt.regNo + ")"}</p>
                        <hr />
                        {receipt.items.map((i, index) => (
                            <div className="sum-row" key={index}>
                                <span>{i.name} x{i.qty}</span><span>{rs(i.price * i.qty)}</span>
                            </div>
                        ))}
                        <hr />
                        <div className="sum-row"><span>Subtotal</span><span>{rs(receipt.subtotal)}</span></div>
                        <div className="sum-row"><span>Discount</span><span>{rs(receipt.discount)}</span></div>
                        <div className="sum-row"><span>Tax</span><span>{rs(receipt.tax)}</span></div>
                        <div className="sum-row"><strong>Total ({receipt.paymentMethod})</strong><strong>{rs(receipt.total)}</strong></div>
                    </div>
                    <button className="btn primary full" onClick={() => window.print()}>Print</button>
                </Modal>
            )}
        </div>
    );
}

export default Billing;
