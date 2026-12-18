
"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

// ============================================
// API RESPONSE HELPER
// ============================================

const getData = (response) => response?.data ?? response;

const getErrorMessage = (error) =>
    error?.message || "Something went wrong";

// ============================================
// QUERY PARAMS HELPER
// ============================================

const buildQuery = (params = {}) => {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {
            query.set(key, String(value));
        }
    });

    const queryString = query.toString();

    return queryString ? `?${queryString}` : "";
};

// ============================================
// VEHICLE TYPES
// ============================================

export const useVehicleTypes = () => {
    const [types, setTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchTypes = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api("/vehicles/types");

            setTypes(getData(response) || []);

            return {
                success: true,
                data: getData(response),
            };
        } catch (err) {
            setError(getErrorMessage(err));

            return {
                success: false,
                message: getErrorMessage(err),
            };
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTypes();
    }, [fetchTypes]);

    return {
        types,
        loading,
        error,
        refetch: fetchTypes,
    };
};

// ============================================
// VEHICLE BRANDS
// ============================================

export const useVehicleBrands = (filters = {}) => {
    const [brands, setBrands] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const {
        type,
        vehicleType,
        search,
        page = 1,
        limit = 50,
    } = filters;

    const fetchBrands = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const query = buildQuery({
                type,
                vehicleType,
                search,
                page,
                limit,
            });

            const response = await api(
                `/vehicles/brands${query}`
            );

            setBrands(getData(response) || []);
            setPagination(response?.pagination || null);

            return {
                success: true,
                data: getData(response),
                pagination: response?.pagination,
            };
        } catch (err) {
            setError(getErrorMessage(err));

            return {
                success: false,
                message: getErrorMessage(err),
            };
        } finally {
            setLoading(false);
        }
    }, [type, vehicleType, search, page, limit]);

    useEffect(() => {
        fetchBrands();
    }, [fetchBrands]);

    return {
        brands,
        pagination,
        loading,
        error,
        refetch: fetchBrands,
    };
};

// ============================================
// VEHICLE MODELS
// ============================================

export const useVehicleModels = (filters = {}) => {
    const [models, setModels] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const {
        brandId,
        type,
        vehicleType,
        search,
        page = 1,
        limit = 50,
    } = filters;

    const fetchModels = useCallback(async () => {
        if (!brandId) {
            setModels([]);
            setPagination(null);
            setLoading(false);
            return {
                success: true,
                data: [],
            };
        }

        setLoading(true);
        setError(null);

        try {
            const query = buildQuery({
                brandId,
                type,
                vehicleType,
                search,
                page,
                limit,
            });

            const response = await api(
                `/vehicles/models${query}`
            );

            setModels(getData(response) || []);
            setPagination(response?.pagination || null);

            return {
                success: true,
                data: getData(response),
                pagination: response?.pagination,
            };
        } catch (err) {
            setError(getErrorMessage(err));

            return {
                success: false,
                message: getErrorMessage(err),
            };
        } finally {
            setLoading(false);
        }
    }, [
        brandId,
        type,
        vehicleType,
        search,
        page,
        limit,
    ]);

    useEffect(() => {
        fetchModels();
    }, [fetchModels]);

    return {
        models,
        pagination,
        loading,
        error,
        refetch: fetchModels,
    };
};

// ============================================
// SINGLE VEHICLE MODEL
// ============================================

export const useVehicleModel = (id) => {
    const [model, setModel] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchModel = useCallback(async () => {
        if (!id) {
            setModel(null);
            return {
                success: false,
                message: "Vehicle model ID is required",
            };
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api(
                `/vehicles/models/${id}`
            );

            const data = getData(response);

            setModel(data);

            return {
                success: true,
                data,
            };
        } catch (err) {
            setError(getErrorMessage(err));

            return {
                success: false,
                message: getErrorMessage(err),
            };
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchModel();
    }, [fetchModel]);

    return {
        model,
        loading,
        error,
        refetch: fetchModel,
    };
};

// ============================================
// VEHICLE STATISTICS
// ============================================

export const useVehicleStats = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStats = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api("/vehicles/stats");

            const data = getData(response);

            setStats(data);

            return {
                success: true,
                data,
            };
        } catch (err) {
            setError(getErrorMessage(err));

            return {
                success: false,
                message: getErrorMessage(err),
            };
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return {
        stats,
        loading,
        error,
        refetch: fetchStats,
    };
};

// ============================================
// VEHICLE SYNC STATUS
// ============================================

export const useVehicleSyncStatus = () => {
    const [syncStatus, setSyncStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchSyncStatus = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api(
                "/vehicles/sync-status"
            );

            const data = getData(response);

            setSyncStatus(data);

            return {
                success: true,
                data,
            };
        } catch (err) {
            setError(getErrorMessage(err));

            return {
                success: false,
                message: getErrorMessage(err),
            };
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSyncStatus();
    }, [fetchSyncStatus]);

    return {
        syncStatus,
        loading,
        error,
        refetch: fetchSyncStatus,
    };
};

// ============================================
// START VEHICLE SYNC
// ============================================

export const useStartVehicleSync = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const startSync = useCallback(async () => {
        if (loading) {
            return {
                success: false,
                message: "Vehicle synchronization is already starting",
            };
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api("/vehicles/sync", {
                method: "POST",
            });

            return {
                success: true,
                message:
                    response?.message ||
                    "Vehicle synchronization started",
                data: getData(response),
            };
        } catch (err) {
            const message = getErrorMessage(err);

            setError(message);

            return {
                success: false,
                message,
            };
        } finally {
            setLoading(false);
        }
    }, [loading]);

    return {
        startSync,
        loading,
        error,
    };
};
