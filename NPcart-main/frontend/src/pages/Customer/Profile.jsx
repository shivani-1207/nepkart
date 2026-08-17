import { MapPin, Plus, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import PageShell from "../../components/PageShell.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const emptyAddress = {
  label: "Home",
  line1: "",
  line2: "",
  landmark: "",
  city: "Siddhartha Nagar",
  state: "Uttar Pradesh",
  pincode: "",
  latitude: "",
  longitude: "",
  isDefault: true
};

function normalizeAddress(address, index) {
  return {
    ...emptyAddress,
    ...address,
    isDefault: Boolean(address?.isDefault) || index === 0
  };
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const initialAddresses = user?.addresses?.length ? user.addresses.map(normalizeAddress) : [{ ...emptyAddress }];
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    addresses: initialAddresses
  });
  const isComplete = useMemo(() => Boolean(form.name && form.email && form.addresses.some((address) => address.line1)), [form]);

  function updateAddress(index, key, value) {
    setForm((current) => ({
      ...current,
      addresses: current.addresses.map((address, addressIndex) =>
        addressIndex === index ? { ...address, [key]: value } : address
      )
    }));
  }

  function addAddress() {
    setForm((current) => ({
      ...current,
      addresses: [...current.addresses, { ...emptyAddress, label: `Address ${current.addresses.length + 1}`, isDefault: false }]
    }));
  }

  function removeAddress(index) {
    setForm((current) => {
      const next = current.addresses.filter((_, addressIndex) => addressIndex !== index);
      if (next.length && !next.some((address) => address.isDefault)) next[0].isDefault = true;
      return { ...current, addresses: next.length ? next : [{ ...emptyAddress }] };
    });
  }

  function setDefault(index) {
    setForm((current) => ({
      ...current,
      addresses: current.addresses.map((address, addressIndex) => ({ ...address, isDefault: addressIndex === index }))
    }));
  }

  function useCurrentLocation(index) {
    if (!navigator.geolocation) {
      toast.error("Location is not supported in this browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateAddress(index, "latitude", position.coords.latitude);
        updateAddress(index, "longitude", position.coords.longitude);
        toast.success("Location coordinates added");
      },
      () => toast.error("Location permission failed. You can save address manually.")
    );
  }

  async function save(e) {
    e.preventDefault();
    const addresses = form.addresses
      .filter((address) => address.line1.trim())
      .map((address) => ({
        ...address,
        latitude: address.latitude ? Number(address.latitude) : undefined,
        longitude: address.longitude ? Number(address.longitude) : undefined
      }));

    if (!addresses.length) {
      toast.error("Add at least one delivery address");
      return;
    }

    await updateProfile({
      name: form.name,
      email: form.email,
      phone: form.phone,
      addresses
    });
  }

  return (
    <PageShell
      title="Profile"
      subtitle="Complete your contact details and delivery addresses. Checkout will use your default address."
    >
      <form onSubmit={save} className="space-y-5">
        <section className="panel grid gap-4 p-5 md:grid-cols-3">
          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Full name</span>
            <input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input className="field" required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-semibold text-slate-700">Phone optional</span>
            <input className="field" type="tel" placeholder="For delivery call" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Delivery addresses</h2>
              <p className="text-sm text-slate-500">{isComplete ? "Profile is ready for checkout." : "Add address to complete your profile."}</p>
            </div>
            <button className="btn-secondary" type="button" onClick={addAddress}>
              <Plus size={17} /> Add address
            </button>
          </div>

          {form.addresses.map((address, index) => (
            <article className="panel space-y-4 p-5" key={index}>
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div className="flex items-center gap-2">
                  <MapPin className="text-teal-700" size={20} />
                  <strong>Address {index + 1}</strong>
                  {address.isDefault && <span className="rounded-md bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-800">Default</span>}
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary" type="button" onClick={() => setDefault(index)}>
                    <Star size={16} /> Default
                  </button>
                  <button className="btn-secondary" type="button" onClick={() => removeAddress(index)} title="Remove address">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-4">
                <input className="field" placeholder="Label e.g. Home" value={address.label} onChange={(e) => updateAddress(index, "label", e.target.value)} />
                <input className="field md:col-span-3" required placeholder="House, street, area" value={address.line1} onChange={(e) => updateAddress(index, "line1", e.target.value)} />
                <input className="field md:col-span-2" placeholder="Nearby landmark" value={address.landmark} onChange={(e) => updateAddress(index, "landmark", e.target.value)} />
                <input className="field md:col-span-2" placeholder="Line 2 optional" value={address.line2} onChange={(e) => updateAddress(index, "line2", e.target.value)} />
                <input className="field" placeholder="City" value={address.city} onChange={(e) => updateAddress(index, "city", e.target.value)} />
                <input className="field" placeholder="State" value={address.state} onChange={(e) => updateAddress(index, "state", e.target.value)} />
                <input className="field" placeholder="Pincode" value={address.pincode} onChange={(e) => updateAddress(index, "pincode", e.target.value)} />
                <button className="btn-secondary" type="button" onClick={() => useCurrentLocation(index)}>
                  <MapPin size={16} /> Use location
                </button>
              </div>

              {(address.latitude || address.longitude) && (
                <p className="text-xs text-slate-500">
                  Coordinates: {address.latitude || "-"}, {address.longitude || "-"}
                </p>
              )}
            </article>
          ))}
        </section>

        <button className="btn-primary">Save profile</button>
      </form>
    </PageShell>
  );
}
