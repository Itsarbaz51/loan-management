
"use client";

import { useState } from "react";
import {
    CarFront,
    Bike,
    Truck,
    Bus,
    RefreshCw,
    Database,
    Layers3,
    CheckCircle2,
    Clock3,
    AlertCircle,
    ArrowRight,
    Plus,
    Search,
    Car,
} from "lucide-react";

import Link from "next/link";

import PageTitle from "@/components/ui/PageTitle";
import Button from "@/components/ui/Button";
import Card, {
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/Card";

import {
    useVehicleStats,
    useVehicleSyncStatus,
    useStartVehicleSync,
} from "@/hook/useVehicles";

// ============================================
// HELPERS
// ============================================

const formatDate = (date) => {
    if (!date) return "Never synchronized";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getStatusColor = (status) => {
    switch (status) {
        case "SUCCESS":
            return "text-green-600 bg-green-50";
        case "RUNNING":
            return "text-blue-600 bg-blue-50";
        case "PARTIAL":
            return "text-yellow-600 bg-yellow-50";
        case "FAILED":
            return "text-red-600 bg-red-50";
        default:
            return "text-muted-foreground bg-muted";
    }
};

const getVehicleIcon = (value) => {
    const type = String(value).toUpperCase();

    if (type.includes("BIKE") || type.includes("TWO")) {
        return Bike;
    }

    if (type.includes("TRUCK") || type.includes("COMMERCIAL")) {
        return Truck;
    }

    if (type.includes("BUS")) {
        return Bus;
    }

    return CarFront;
};

// ============================================
// STAT CARD
// ============================================

function StatCard({ title, value, description, icon: Icon }) {
    return (
        <Card>
            <CardContent className="p-5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">
                            {title}
                        </p>

                        <h3 className="mt-2 text-3xl font-bold tracking-tight">
                            {Number(value || 0).toLocaleString("en-IN")}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                            {description}
                        </p>
                    </div>

                    <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon size={23} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// MAIN PAGE
// ============================================

export default function VehicleDashboardPage() {
    const {
        stats,
        loading,
        error,
        refetch: refreshStats,
    } = useVehicleStats();

    const {
        syncStatus,
        loading: syncLoading,
        refetch: refreshSync,
    } = useVehicleSyncStatus();

    const {
        startSync,
        loading: startingSync,
    } = useStartVehicleSync();

    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [search, setSearch] = useState("");

    // ==========================================
    // REFRESH
    // ==========================================

    const handleRefresh = async () => {
        await Promise.all([
            refreshStats(),
            refreshSync(),
        ]);
    };

    // ==========================================
    // START SYNC
    // ==========================================

    const handleStartSync = async () => {
        setActionMessage("");
        setActionError("");

        if (syncStatus?.isRunning) {
            setActionError("Vehicle synchronization is already running.");
            return;
        }

        const result = await startSync();

        if (result.success) {
            setActionMessage(result.message);
            await refreshSync();
        } else {
            setActionError(result.message);
        }
    };

    const isSyncRunning = syncStatus?.isRunning || startingSync;
    const lastSync = syncStatus?.lastSync;

    // ==========================================
    // UI
    // ==========================================

    return (
        <div className="space-y-6">

            {/* PAGE HEADER */}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                <PageTitle
                    title="Vehicle Management"
                    description="Manage vehicles, brands, models and synchronization."
                />

                <div className="flex flex-wrap gap-2">

                    <Button
                        variant="outline"
                        onClick={handleRefresh}
                        disabled={loading || syncLoading}
                    >
                        <RefreshCw
                            size={16}
                            className={loading || syncLoading ? "animate-spin" : ""}
                        />
                        Refresh
                    </Button>

                    <Link href="/dashboard/vehicle-management/add">
                        <Button>
                            <Plus size={16} />
                            Add Vehicle
                        </Button>
                    </Link>

                    <Button
                        onClick={handleStartSync}
                        disabled={isSyncRunning}
                    >
                        <RefreshCw
                            size={16}
                            className={isSyncRunning ? "animate-spin" : ""}
                        />

                        {isSyncRunning ? "Sync Running..." : "Start Sync"}
                    </Button>

                </div>
            </div>

            {/* NOTIFICATIONS */}

            {actionMessage && (
                <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    <CheckCircle2 size={17} />
                    {actionMessage}
                </div>
            )}

            {actionError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={17} />
                    {actionError}
                </div>
            )}

            {/* ERROR */}

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {/* DATABASE STATISTICS */}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Total Brands"
                    value={stats?.totalBrands}
                    description="Available vehicle manufacturers"
                    icon={CarFront}
                />

                <StatCard
                    title="Total Models"
                    value={stats?.totalModels}
                    description="Registered vehicle models"
                    icon={Database}
                />

                <StatCard
                    title="Vehicle Types"
                    value={stats?.totalVehicleTypes}
                    description="Supported vehicle categories"
                    icon={Layers3}
                />

                <StatCard
                    title="Available Types"
                    value={stats?.availableVehicleTypes}
                    description="Types with available models"
                    icon={CheckCircle2}
                />

            </div>

            {/* CREATED VEHICLES */}

            <Card>

                <CardHeader>
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                        <div>
                            <CardTitle>Created Vehicles</CardTitle>

                            <CardDescription className="mt-1">
                                View and manage vehicles added to the system.
                            </CardDescription>
                        </div>

                        <Link href="/dashboard/vehicle-management/add">
                            <Button>
                                <Plus size={16} />
                                Add Vehicle
                            </Button>
                        </Link>

                    </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-0">

                    {/* SEARCH */}

                    <div className="relative max-w-sm">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search vehicle..."
                            className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                        />
                    </div>

                    {/* EMPTY STATE */}

                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-12 text-center">

                        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Car size={27} />
                        </div>

                        <h3 className="text-base font-semibold">
                            No Vehicles Added Yet
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                            Start adding vehicles to your system. All created
                            vehicles will appear here.
                        </p>

                        <Link
                            href="/dashboard/vehicle-management/add"
                            className="mt-5"
                        >
                            <Button>
                                <Plus size={16} />
                                Add Your First Vehicle
                            </Button>
                        </Link>

                    </div>

                </CardContent>
            </Card>

            {/* MAIN CONTENT */}

            <div className="grid gap-6 xl:grid-cols-3">

                {/* VEHICLE TYPES */}

                <div className="xl:col-span-2">

                    <Card>

                        <CardHeader>
                            <CardTitle>Vehicle Types</CardTitle>

                            <CardDescription>
                                Overview of available vehicle categories in India.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="pt-0">

                            {loading ? (
                                <div className="py-10 text-center text-sm text-muted-foreground">
                                    Loading vehicle types...
                                </div>
                            ) : stats?.vehicleTypes?.length ? (

                                <div className="grid gap-3 sm:grid-cols-2">

                                    {stats.vehicleTypes.map((type) => {
                                        const Icon = getVehicleIcon(type.value);

                                        return (
                                            <div
                                                key={type.value}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-border p-4 transition hover:bg-muted/40"
                                            >

                                                <div className="flex min-w-0 items-center gap-3">

                                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                        <Icon size={21} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold">
                                                            {type.label}
                                                        </p>

                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            {type.available
                                                                ? "Available"
                                                                : "No models available"}
                                                        </p>
                                                    </div>

                                                </div>

                                                <div className="text-right">
                                                    <p className="text-xl font-bold">
                                                        {Number(type.totalModels || 0).toLocaleString("en-IN")}
                                                    </p>

                                                    <p className="text-[10px] text-muted-foreground">
                                                        Models
                                                    </p>
                                                </div>

                                            </div>
                                        );
                                    })}

                                </div>

                            ) : (
                                <div className="py-10 text-center text-sm text-muted-foreground">
                                    No vehicle types available.
                                </div>
                            )}

                        </CardContent>

                    </Card>

                </div>

                {/* SYNC INFORMATION */}

                <Card>

                    <CardHeader>
                        <CardTitle>Synchronization</CardTitle>

                        <CardDescription>
                            Vehicle database synchronization details.
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5 pt-0">

                        <div className="rounded-xl border border-border p-4">

                            <div className="flex items-center justify-between gap-2">

                                <span className="text-sm font-medium">
                                    Current Status
                                </span>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                                        syncStatus?.isRunning
                                            ? "RUNNING"
                                            : lastSync?.status
                                    )}`}
                                >
                                    {syncStatus?.isRunning
                                        ? "RUNNING"
                                        : lastSync?.status || "NOT STARTED"}
                                </span>

                            </div>

                            <div className="mt-4 space-y-3">

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Total Brands
                                    </span>

                                    <span className="font-semibold">
                                        {lastSync?.totalBrands ?? 0}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        Total Models
                                    </span>

                                    <span className="font-semibold">
                                        {lastSync?.totalModels ?? 0}
                                    </span>
                                </div>

                            </div>

                        </div>

                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                                <Clock3 size={16} className="text-muted-foreground" />
                                Last Started
                            </div>

                            <p className="text-sm text-muted-foreground">
                                {formatDate(lastSync?.startedAt)}
                            </p>
                        </div>

                        <div>
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                                <CheckCircle2 size={16} className="text-muted-foreground" />
                                Last Completed
                            </div>

                            <p className="text-sm text-muted-foreground">
                                {formatDate(lastSync?.completedAt)}
                            </p>
                        </div>

                        <div className="border-t border-border pt-4">

                            <Button
                                className="w-full"
                                onClick={handleStartSync}
                                disabled={isSyncRunning}
                            >
                                <RefreshCw
                                    size={16}
                                    className={isSyncRunning ? "animate-spin" : ""}
                                />

                                {isSyncRunning
                                    ? "Synchronization Running"
                                    : "Synchronize Vehicles"}
                            </Button>

                        </div>

                    </CardContent>

                </Card>

            </div>

            {/* QUICK NAVIGATION */}

            <Card>

                <CardHeader>
                    <CardTitle>Vehicle Database</CardTitle>

                    <CardDescription>
                        Explore the available vehicle brands and models.
                    </CardDescription>
                </CardHeader>

                <CardContent className="grid gap-3 pt-0 sm:grid-cols-2">

                    <Link
                        href="/dashboard/vehicles/brands"
                        className="flex items-center justify-between rounded-xl border border-border p-4 transition hover:border-primary hover:bg-primary/5"
                    >

                        <div className="flex items-center gap-3">

                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <CarFront size={20} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold">
                                    Vehicle Brands
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    Browse all manufacturers
                                </p>
                            </div>

                        </div>

                        <ArrowRight size={18} />

                    </Link>

                    <Link
                        href="/dashboard/vehicles/models"
                        className="flex items-center justify-between rounded-xl border border-border p-4 transition hover:border-primary hover:bg-primary/5"
                    >

                        <div className="flex items-center gap-3">

                            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Database size={20} />
                            </div>

                            <div>
                                <p className="text-sm font-semibold">
                                    Vehicle Models
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    Explore models by brand
                                </p>
                            </div>

                        </div>

                        <ArrowRight size={18} />

                    </Link>

                </CardContent>

            </Card>

        </div>
    );
}
