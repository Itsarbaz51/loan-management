
"use client";

import { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    CarFront,
    Save,
    Loader2,
} from "lucide-react";

import PageTitle from "@/components/ui/PageTitle";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Card, {
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/Card";

import {
    useVehicleTypes,
    useVehicleBrands,
    useVehicleModels,
} from "@/hook/useVehicles";

// ============================================
// INPUT FIELD
// ============================================

function FormInput({
    label,
    name,
    value,
    onChange,
    type = "text",
    placeholder,
    required = false,
    ...props
}) {
    return (
        <div className="grid gap-1.5">
            <label className="text-sm font-medium text-foreground">
                {label}
                {required && <span className="ml-1 text-destructive">*</span>}
            </label>

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                {...props}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
        </div>
    );
}

// ============================================
// MAIN PAGE
// ============================================

export default function AddVehiclePage() {
    const [formData, setFormData] = useState({
        vehicleType: "",
        brandId: "",
        modelId: "",
        variant: "",
        manufacturingYear: "",
        vehicleCondition: "NEW",
        registrationNumber: "",
        chassisNumber: "",
        engineNumber: "",
        invoiceValue: "",
        insuranceCompany: "",
        insurancePolicyNumber: "",
        insuranceExpiryDate: "",
        valuationAmount: "",
        valuationDate: "",
    });

    const [validationError, setValidationError] = useState("");

    // ==========================================
    // VEHICLE TYPES
    // ==========================================

    const {
        types = [],
        loading: typesLoading,
    } = useVehicleTypes();

    // ==========================================
    // VEHICLE BRANDS
    // ==========================================

    const {
        brands = [],
        loading: brandsLoading,
    } = useVehicleBrands({
        vehicleType: formData.vehicleType,
        limit: 100,
    });

    // ==========================================
    // VEHICLE MODELS
    // ==========================================

    const {
        models = [],
        loading: modelsLoading,
    } = useVehicleModels({
        brandId: formData.brandId,
        vehicleType: formData.vehicleType,
        limit: 100,
    });

    // ==========================================
    // INPUT CHANGE
    // ==========================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setValidationError("");
    };

    // ==========================================
    // CATEGORY CHANGE
    // ==========================================

    const handleVehicleTypeChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            vehicleType: value,
            brandId: "",
            modelId: "",
        }));
    };

    // ==========================================
    // BRAND CHANGE
    // ==========================================

    const handleBrandChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            brandId: value,
            modelId: "",
        }));
    };

    // ==========================================
    // FORM SUBMIT
    // ==========================================

    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationError("");

        if (!formData.vehicleType) {
            setValidationError("Please select vehicle category.");
            return;
        }

        if (!formData.brandId) {
            setValidationError("Please select vehicle brand.");
            return;
        }

        if (!formData.modelId) {
            setValidationError("Please select vehicle model.");
            return;
        }

        if (
            formData.vehicleCondition === "USED" &&
            !formData.registrationNumber.trim()
        ) {
            setValidationError("Registration number is required for used vehicles.");
            return;
        }

        // Create API integration will be added after confirming
        // the backend vehicle creation endpoint and request schema.
        setValidationError(
            "Vehicle form is ready. Backend create API integration is pending."
        );
    };

    // ==========================================
    // DROPDOWN OPTIONS
    // ==========================================

    const typeOptions = types.map((type) => ({
        value: type.value,
        label: type.label,
    }));

    const brandOptions = brands.map((brand) => ({
        value: brand._id || brand.id,
        label: brand.name,
    }));

    const modelOptions = models.map((model) => ({
        value: model._id || model.id,
        label: model.name,
    }));

    const currentYear = new Date().getFullYear();

    const yearOptions = Array.from(
        { length: 40 },
        (_, index) => {
            const year = currentYear - index;

            return {
                value: String(year),
                label: String(year),
            };
        }
    );

    // ==========================================
    // UI
    // ==========================================

    return (
        <div className="space-y-6">

            {/* HEADER */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <div>
                    <Link
                        href="/dashboard/vehicle-management"
                        className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary"
                    >
                        <ArrowLeft size={16} />
                        Back to Vehicle Management
                    </Link>

                    <PageTitle
                        title="Add Vehicle"
                        description="Enter vehicle details for loan management."
                    />
                </div>

            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* VEHICLE INFORMATION */}

                <Card>

                    <CardHeader>
                        <div className="flex items-center gap-3">

                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <CarFront size={22} />
                            </div>

                            <div>
                                <CardTitle>Vehicle Information</CardTitle>

                                <CardDescription>
                                    Enter basic vehicle details.
                                </CardDescription>
                            </div>

                        </div>
                    </CardHeader>

                    <CardContent className="grid gap-5 pt-0 sm:grid-cols-2 lg:grid-cols-3">

                        <Select
                            label="Vehicle Category"
                            placeholder={
                                typesLoading
                                    ? "Loading categories..."
                                    : "Select vehicle category"
                            }
                            options={typeOptions}
                            value={formData.vehicleType}
                            onChange={(e) =>
                                handleVehicleTypeChange(e.target.value)
                            }
                            disabled={typesLoading}
                            required
                        />

                        <Select
                            label="Vehicle Brand"
                            placeholder={
                                !formData.vehicleType
                                    ? "Select category first"
                                    : brandsLoading
                                        ? "Loading brands..."
                                        : "Select vehicle brand"
                            }
                            options={brandOptions}
                            value={formData.brandId}
                            onChange={(e) =>
                                handleBrandChange(e.target.value)
                            }
                            disabled={!formData.vehicleType || brandsLoading}
                            required
                        />

                        <Select
                            label="Vehicle Model"
                            placeholder={
                                !formData.brandId
                                    ? "Select brand first"
                                    : modelsLoading
                                        ? "Loading models..."
                                        : "Select vehicle model"
                            }
                            options={modelOptions}
                            value={formData.modelId}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    modelId: e.target.value,
                                }))
                            }
                            disabled={!formData.brandId || modelsLoading}
                            required
                        />

                        <FormInput
                            label="Variant"
                            name="variant"
                            value={formData.variant}
                            onChange={handleChange}
                            placeholder="Enter vehicle variant"
                        />

                        <Select
                            label="Manufacturing Year"
                            placeholder="Select manufacturing year"
                            options={yearOptions}
                            value={formData.manufacturingYear}
                            onChange={handleChange}
                            name="manufacturingYear"
                            required
                        />

                        <Select
                            label="Vehicle Condition"
                            value={formData.vehicleCondition}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    vehicleCondition: e.target.value,
                                    registrationNumber:
                                        e.target.value === "NEW"
                                            ? ""
                                            : prev.registrationNumber,
                                }))
                            }
                            options={[
                                { value: "NEW", label: "New Vehicle" },
                                { value: "USED", label: "Used Vehicle" },
                            ]}
                        />

                        <FormInput
                            label="Registration Number"
                            name="registrationNumber"
                            value={formData.registrationNumber}
                            onChange={handleChange}
                            placeholder="e.g. RJ14AB1234"
                            required={formData.vehicleCondition === "USED"}
                        />

                        <FormInput
                            label="Chassis Number"
                            name="chassisNumber"
                            value={formData.chassisNumber}
                            onChange={handleChange}
                            placeholder="Enter chassis number"
                        />

                        <FormInput
                            label="Engine Number"
                            name="engineNumber"
                            value={formData.engineNumber}
                            onChange={handleChange}
                            placeholder="Enter engine number"
                        />

                    </CardContent>

                </Card>

                {/* FINANCIAL INFORMATION */}

                <Card>

                    <CardHeader>
                        <CardTitle>Financial Information</CardTitle>

                        <CardDescription>
                            Enter vehicle invoice and valuation details.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="grid gap-5 pt-0 sm:grid-cols-2 lg:grid-cols-3">

                        <FormInput
                            label="Invoice Value (₹)"
                            name="invoiceValue"
                            value={formData.invoiceValue}
                            onChange={handleChange}
                            type="number"
                            placeholder="Enter invoice value"
                            min="0"
                        />

                        <FormInput
                            label="Valuation Amount (₹)"
                            name="valuationAmount"
                            value={formData.valuationAmount}
                            onChange={handleChange}
                            type="number"
                            placeholder="Enter valuation amount"
                            min="0"
                        />

                        <FormInput
                            label="Valuation Date"
                            name="valuationDate"
                            value={formData.valuationDate}
                            onChange={handleChange}
                            type="date"
                        />

                    </CardContent>

                </Card>

                {/* INSURANCE INFORMATION */}

                <Card>

                    <CardHeader>
                        <CardTitle>Insurance Details</CardTitle>

                        <CardDescription>
                            Enter vehicle insurance information, if available.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="grid gap-5 pt-0 sm:grid-cols-2 lg:grid-cols-3">

                        <FormInput
                            label="Insurance Company"
                            name="insuranceCompany"
                            value={formData.insuranceCompany}
                            onChange={handleChange}
                            placeholder="Enter insurance company"
                        />

                        <FormInput
                            label="Insurance Policy Number"
                            name="insurancePolicyNumber"
                            value={formData.insurancePolicyNumber}
                            onChange={handleChange}
                            placeholder="Enter policy number"
                        />

                        <FormInput
                            label="Insurance Expiry Date"
                            name="insuranceExpiryDate"
                            value={formData.insuranceExpiryDate}
                            onChange={handleChange}
                            type="date"
                        />

                    </CardContent>

                </Card>

                {/* VALIDATION MESSAGE */}

                {validationError && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                        {validationError}
                    </div>
                )}

                {/* ACTIONS */}

                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                    <Link href="/dashboard/vehicle-management">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                        >
                            Cancel
                        </Button>
                    </Link>

                    <Button type="submit">
                        <Save size={16} />
                        Save Vehicle
                    </Button>

                </div>

            </form>

        </div>
    );
}
