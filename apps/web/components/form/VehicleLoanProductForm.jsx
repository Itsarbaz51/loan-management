"use client";

import { CarFront, Bike, Truck, Wallet, Settings2 } from "lucide-react";

const VEHICLE_CATEGORIES = [
  {
    value: "TWO_WHEELER",
    label: "Two Wheeler",
    description: "Bike, Scooter etc.",
    icon: Bike,
  },
  {
    value: "FOUR_WHEELER",
    label: "Four Wheeler",
    description: "Car, SUV etc.",
    icon: CarFront,
  },
  {
    value: "COMMERCIAL",
    label: "Commercial Vehicle",
    description: "Truck, Bus etc.",
    icon: Truck,
  },
];

export default function VehicleLoanProductForm({ value = {}, onChange }) {
  const config = {
    vehicleCategories: ["TWO_WHEELER"],
    minDownPaymentPercentage: "10",
    maxLtvPercentage: "90",
    vehicleCondition: "BOTH",
    maxUsedVehicleAgeYears: "10",
    ...value,
  };

  const handleChange = (field, fieldValue) => {
    onChange?.(field, fieldValue);
  };

  const toggleCategory = (category) => {
    const selected = config.vehicleCategories || [];

    const updated = selected.includes(category)
      ? selected.filter((item) => item !== category)
      : [...selected, category];

    handleChange("vehicleCategories", updated);
  };

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

  const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

  return (
    <div className="space-y-6">
      {/* Vehicle Categories */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CarFront className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">Vehicle Categories</h3>
        </div>

        <p className="text-sm text-muted-foreground">
          Select the vehicle categories allowed under this loan product.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {VEHICLE_CATEGORIES.map((category) => {
            const Icon = category.icon;
            const selected = config.vehicleCategories.includes(category.value);

            return (
              <button
                key={category.value}
                type="button"
                onClick={() => toggleCategory(category.value)}
                className={`rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    className={`h-6 w-6 ${
                      selected ? "text-primary" : "text-muted-foreground"
                    }`}
                  />

                  <span
                    className={`h-4 w-4 rounded-full border ${
                      selected
                        ? "border-primary bg-primary"
                        : "border-muted-foreground"
                    }`}
                  />
                </div>

                <h4 className="mt-3 text-sm font-semibold">{category.label}</h4>

                <p className="mt-1 text-xs text-muted-foreground">
                  {category.description}
                </p>
              </button>
            );
          })}
        </div>

        {config.vehicleCategories.length === 0 && (
          <p className="text-xs text-red-500">
            Please select at least one vehicle category.
          </p>
        )}
      </section>

      {/* Vehicle Condition */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Settings2 className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">Vehicle Condition Policy</h3>
        </div>

        <div>
          <label className={labelClass}>Allowed Vehicle Condition *</label>

          <select
            value={config.vehicleCondition}
            onChange={(e) => handleChange("vehicleCondition", e.target.value)}
            className={inputClass}
          >
            <option value="NEW">New Vehicles Only</option>
            <option value="USED">Used Vehicles Only</option>
            <option value="BOTH">New & Used Vehicles</option>
          </select>
        </div>

        {(config.vehicleCondition === "USED" ||
          config.vehicleCondition === "BOTH") && (
          <div>
            <label className={labelClass}>
              Maximum Used Vehicle Age (Years) *
            </label>

            <input
              type="number"
              min="0"
              value={config.maxUsedVehicleAgeYears}
              onChange={(e) =>
                handleChange("maxUsedVehicleAgeYears", e.target.value)
              }
              placeholder="e.g. 10"
              className={inputClass}
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Maximum permitted age of a used vehicle.
            </p>
          </div>
        )}
      </section>

      {/* Down Payment */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-primary" />
          <h3 className="text-base font-semibold">
            Down Payment & Loan-to-Value
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Minimum Down Payment (%) *</label>

            <input
              type="number"
              min="0"
              max="100"
              value={config.minDownPaymentPercentage}
              onChange={(e) =>
                handleChange("minDownPaymentPercentage", e.target.value)
              }
              placeholder="e.g. 10"
              className={inputClass}
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Minimum percentage of vehicle value customer must pay.
            </p>
          </div>

          <div>
            <label className={labelClass}>Maximum LTV Percentage (%) *</label>

            <input
              type="number"
              min="0"
              max="100"
              value={config.maxLtvPercentage}
              onChange={(e) => handleChange("maxLtvPercentage", e.target.value)}
              placeholder="e.g. 90"
              className={inputClass}
            />

            <p className="mt-1 text-xs text-muted-foreground">
              Maximum loan amount as a percentage of vehicle value.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
