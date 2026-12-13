"use client";

import { clearTokens, getUserId } from "@/lib/auth";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Car,
  Eye,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Route,
  Trash2,
  X,
} from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Vehicle {
  id: number;
  vehicle_id?: number;
  vehicle_name: string;
  driver_name: string;
  plate_number: string;
  total_seats: number;
  available_seats: number;
  created_at?: string;
}

interface Trip {
  trip_id: number;
  id?: number;
  user_id: number;
  vehicle_id: number;
  departure_date: number;
  expected_arrival: number;
  actual_arrival: number;
}

type ActiveTab = "vehicles" | "trips";

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });
  const [activeTab, setActiveTab] = useState<ActiveTab>("vehicles");

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const [vehicleName, setVehicleName] = useState("");
  const [driverName, setDriverName] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [totalSeats, setTotalSeats] = useState("");
  const [availableSeats, setAvailableSeats] = useState("");

  const [tripVehicleId, setTripVehicleId] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [expectedArrival, setExpectedArrival] = useState("");
  const [actualArrival, setActualArrival] = useState("");
  const fetchCurrentTabData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (activeTab === "vehicles") {
        const data = await apiClient<Vehicle[]>(CONFIG.ENDPOINTS.VEHICLES, {
          method: "GET",
          requiresAuth: true,
        });
        setVehicles(Array.isArray(data) ? data : []);
      } else if (activeTab === "trips") {
        const data = await apiClient<Trip[]>(CONFIG.ENDPOINTS.TRIPS, {
          method: "GET",
          requiresAuth: true,
        });
        setTrips(Array.isArray(data) ? data : []);
      }
    } catch (err: any) {
      setError(err.message || `Failed to fetch ${activeTab}.`);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!isChecking) {
      fetchCurrentTabData();
    }
  }, [isChecking, fetchCurrentTabData]);

  const handleTabSwitch = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsFormOpen(false);
    setEditingId(null);
    setSelectedVehicle(null);
    setSelectedTrip(null);
    setError("");
    setSuccess("");
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setVehicleName("");
    setDriverName("");
    setPlateNumber("");
    setTotalSeats("");
    setAvailableSeats("");
    setTripVehicleId("");
    setDepartureDate("");
    setExpectedArrival("");
    setActualArrival("");
  };

  const openCreateForm = () => {
    closeForm();
    setSelectedVehicle(null);
    setSelectedTrip(null);
    setError("");
    setSuccess("");
    setIsFormOpen(true);
  };

  const openEditVehicle = (veh: Vehicle) => {
    closeForm();
    setEditingId(veh.id ?? veh.vehicle_id!);
    setVehicleName(veh.vehicle_name);
    setDriverName(veh.driver_name);
    setPlateNumber(veh.plate_number);
    setTotalSeats(String(veh.total_seats));
    setAvailableSeats(String(veh.available_seats));
    setSelectedVehicle(null);
    setIsFormOpen(true);
  };

  const openEditTrip = (trip: Trip) => {
    closeForm();
    setEditingId(trip.trip_id ?? trip.id!);
    setTripVehicleId(String(trip.vehicle_id));
    setDepartureDate(String(trip.departure_date ?? ""));
    setExpectedArrival(String(trip.expected_arrival ?? ""));
    setActualArrival(String(trip.actual_arrival ?? ""));
    setSelectedTrip(null);
    setIsFormOpen(true);
  };
  const handleViewItem = async (id: number) => {
    setError("");
    setSuccess("");
    try {
      if (activeTab === "vehicles") {
        const data = await apiClient<Vehicle>(`${CONFIG.ENDPOINTS.VEHICLES}/${id}`, {
          method: "GET",
          requiresAuth: true,
        });
        setSelectedVehicle(data);
      } else if (activeTab === "trips") {
        const data = await apiClient<Trip>(`${CONFIG.ENDPOINTS.TRIPS}/${id}`, {
          method: "GET",
          requiresAuth: true,
        });
        setSelectedTrip(data);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load details.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    const userId = getUserId();
    if (!userId && activeTab === "trips") {
      setError("Unable to determine user ID from token. Please log in again.");
      setSubmitting(false);
      return;
    }

    try {
      if (activeTab === "vehicles") {
        const url =
          editingId !== null
            ? `${CONFIG.ENDPOINTS.VEHICLES}/${editingId}`
            : CONFIG.ENDPOINTS.VEHICLES;
        await apiClient(url, {
          method: editingId !== null ? "PUT" : "POST",
          requiresAuth: true,
          body: JSON.stringify({
            vehicle_name: vehicleName,
            driver_name: driverName,
            plate_number: plateNumber,
            total_seats: Number(totalSeats),
            available_seats: Number(availableSeats),
          }),
        });
      } else if (activeTab === "trips") {
        const url =
          editingId !== null
            ? `${CONFIG.ENDPOINTS.TRIPS}/${editingId}`
            : CONFIG.ENDPOINTS.TRIPS;
        await apiClient(url, {
          method: editingId !== null ? "PUT" : "POST",
          requiresAuth: true,
          body: JSON.stringify({
            user_id: Number(userId),
            vehicle_id: Number(tripVehicleId),
            departure_date: Number(departureDate),
            expected_arrival: Number(expectedArrival),
            actual_arrival: Number(actualArrival),
          }),
        });
      }

      setSuccess(
        editingId !== null
          ? `Record #${editingId} updated successfully.`
          : "New record created successfully."
      );
      closeForm();
      await fetchCurrentTabData();
    } catch (err: any) {
      setError(err.message || "Operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(`Are you sure you want to delete #${id}?`)) return;
    setError("");
    setSuccess("");

    try {
      const endpoint =
        activeTab === "vehicles"
          ? CONFIG.ENDPOINTS.VEHICLES
          : CONFIG.ENDPOINTS.TRIPS;

      await apiClient(`${endpoint}/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });

      setSelectedVehicle(null);
      setSelectedTrip(null);
      setSuccess(`Record #${id} deleted successfully.`);
      await fetchCurrentTabData();
    } catch (err: any) {
      setError(err.message || "Failed to delete record.");
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };
  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-red-500" />
          Verifying session...
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-zinc-100 p-6 md:p-8">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[450px] w-[750px] -translate-x-1/2 rounded-full bg-red-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[350px] w-[350px] rounded-full bg-red-950/25 blur-[120px]" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 rounded-xl border border-red-950/60 bg-zinc-950/80 px-6 py-4 backdrop-blur-xl shadow-[0_0_40px_-15px_rgba(220,38,38,0.25)]">
          <div className="flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-red-600 shadow-[0_0_12px_rgba(220,38,38,0.9)] animate-pulse" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-red-400 bg-clip-text text-transparent">
                Fleet &amp; Operations Dashboard
              </h1>
              <p className="text-xs text-zinc-400">
                Manage transportation vehicles and scheduled trips
              </p>
            </div>
          </div>

          <Button
            onClick={handleLogout}
            className="border border-red-800/60 bg-red-950/40 text-red-300 transition-all hover:border-red-500 hover:bg-red-600 hover:text-white hover:shadow-[0_0_20px_-4px_rgba(220,38,38,0.8)]"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </header>

        <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-1.5 backdrop-blur-md w-fit">
          <button
            type="button"
            onClick={() => handleTabSwitch("vehicles")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              activeTab === "vehicles"
                ? "bg-gradient-to-r from-red-700 to-red-600 text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.7)]"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
            }`}
          >
            <Car className="w-4 h-4" />
            Vehicles
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch("trips")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              activeTab === "trips"
                ? "bg-gradient-to-r from-red-700 to-red-600 text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.7)]"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
            }`}
          >
            <Route className="w-4 h-4" />
            Trips
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-950/50 p-3.5 text-sm text-red-300 shadow-inner backdrop-blur-md">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-sm text-emerald-300 shadow-inner backdrop-blur-md">
            {success}
          </div>
        )}
        {isFormOpen && (
          <Card className="overflow-hidden border-red-950/60 bg-zinc-950/85 backdrop-blur-xl shadow-[0_0_50px_-12px_rgba(220,38,38,0.3)]">
            <div className="h-1 w-full bg-gradient-to-r from-red-900 via-red-500 to-red-900" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-5">
              <div>
                <CardTitle className="text-xl font-bold text-white capitalize">
                  {editingId !== null
                    ? `Update ${activeTab.slice(0, -1)} #${editingId}`
                    : `Create New ${activeTab.slice(0, -1)}`}
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Fill in the transportation fleet details below and submit to save.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={closeForm}
                className="text-zinc-400 hover:bg-red-950/50 hover:text-red-400"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {activeTab === "vehicles" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Vehicle Name / Unit</Label>
                      <Input
                        placeholder="e.g. Toyota HiAce Van 01"
                        value={vehicleName}
                        onChange={(e) => setVehicleName(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Assigned Driver</Label>
                      <Input
                        placeholder="e.g. Juan Dela Cruz"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Plate Number</Label>
                      <Input
                        placeholder="e.g. EAA-1234"
                        value={plateNumber}
                        onChange={(e) => setPlateNumber(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Total Seats</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 15"
                        value={totalSeats}
                        onChange={(e) => setTotalSeats(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Available Seats</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 12"
                        value={availableSeats}
                        onChange={(e) => setAvailableSeats(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                  </div>
                )}

                {activeTab === "trips" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Vehicle ID</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 1"
                        value={tripVehicleId}
                        onChange={(e) => setTripVehicleId(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Departure Date (Numeric)</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 20261214"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Expected Arrival (Numeric)</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 20261215"
                        value={expectedArrival}
                        onChange={(e) => setExpectedArrival(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Actual Arrival (Numeric)</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 20261215"
                        value={actualArrival}
                        onChange={(e) => setActualArrival(e.target.value)}
                        className="border-zinc-800 bg-black/70 text-white"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeForm}
                    className="border-zinc-800 bg-black/60 text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-gradient-to-r from-red-700 to-red-600 font-semibold text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.6)] hover:from-red-600 hover:to-red-500"
                  >
                    {submitting
                      ? "Saving..."
                      : editingId !== null
                      ? "Save Changes"
                      : "Create Record"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {(selectedVehicle || selectedTrip) && (
          <Card className="overflow-hidden border-red-950/60 bg-zinc-950/85 backdrop-blur-xl shadow-[0_0_45px_-12px_rgba(220,38,38,0.25)]">
            <div className="h-1 w-full bg-gradient-to-r from-red-900 via-red-500 to-red-900" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-5">
              <CardTitle className="text-xl font-bold text-white capitalize">
                {activeTab.slice(0, -1)} Details
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedVehicle(null);
                  setSelectedTrip(null);
                }}
                className="text-zinc-400 hover:bg-red-950/50 hover:text-red-400"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {Object.entries(selectedVehicle || selectedTrip || {}).map(
                ([key, val]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-zinc-800/80 bg-black/60 p-3"
                  >
                    <span className="text-xs uppercase tracking-wider text-zinc-500 block">
                      {key.replace("_", " ")}
                    </span>
                    <span className="mt-1 font-semibold text-zinc-100 block">
                      {String(val ?? "-")}
                    </span>
                  </div>
                )
              )}
            </CardContent>
          </Card>
        )}
        <Card className="overflow-hidden border-red-950/60 bg-zinc-950/80 backdrop-blur-xl shadow-[0_0_50px_-15px_rgba(220,38,38,0.25)]">
          <div className="h-1 w-full bg-gradient-to-r from-red-900 via-red-500 to-red-900" />
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-6">
            <div>
              <CardTitle className="text-2xl font-bold text-white capitalize">
                {activeTab}
              </CardTitle>
              <CardDescription className="text-zinc-400">
                Manage all {activeTab} records stored in the backend.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={fetchCurrentTabData}
                disabled={loading}
                className="border-zinc-800 bg-black/60 text-zinc-300 hover:border-red-500/50 hover:bg-red-950/30 hover:text-white"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 text-red-400 ${
                    loading ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </Button>
              <Button
                onClick={openCreateForm}
                className="bg-gradient-to-r from-red-700 to-red-600 font-semibold text-white shadow-[0_0_20px_-4px_rgba(220,38,38,0.6)] hover:from-red-600 hover:to-red-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create {activeTab.slice(0, -1)}
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto rounded-lg border border-zinc-800/90 bg-black/50">
              <Table>
                <TableHeader className="bg-zinc-900/90">
                  {activeTab === "vehicles" ? (
                    <TableRow className="border-zinc-800 hover:bg-transparent">
                      <TableHead className="text-red-400">ID</TableHead>
                      <TableHead className="text-zinc-300">Vehicle</TableHead>
                      <TableHead className="text-zinc-300">Driver</TableHead>
                      <TableHead className="text-zinc-300">Plate #</TableHead>
                      <TableHead className="text-zinc-300">Seats (Avail/Total)</TableHead>
                      <TableHead className="text-right text-zinc-300">Actions</TableHead>
                    </TableRow>
                  ) : (
                    <TableRow className="border-zinc-800 hover:bg-transparent">
                      <TableHead className="text-red-400">Trip ID</TableHead>
                      <TableHead className="text-zinc-300">Vehicle ID</TableHead>
                      <TableHead className="text-zinc-300">Departure</TableHead>
                      <TableHead className="text-zinc-300">Expected Arr.</TableHead>
                      <TableHead className="text-zinc-300">Actual Arr.</TableHead>
                      <TableHead className="text-right text-zinc-300">Actions</TableHead>
                    </TableRow>
                  )}
                </TableHeader>

                <TableBody>
                  {loading ? (
                    <TableRow className="border-zinc-800/80">
                      <TableCell colSpan={6} className="h-24 text-center text-zinc-400">
                        Loading {activeTab}...
                      </TableCell>
                    </TableRow>
                  ) : activeTab === "vehicles" ? (
                    vehicles.length === 0 ? (
                      <TableRow className="border-zinc-800/80">
                        <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                          No vehicles found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      vehicles.map((veh) => {
                        const vid = veh.id ?? veh.vehicle_id!;
                        return (
                          <TableRow key={vid} className="border-zinc-800/80 hover:bg-red-950/20">
                            <TableCell className="font-semibold text-red-400">#{vid}</TableCell>
                            <TableCell className="font-medium text-zinc-100">{veh.vehicle_name}</TableCell>
                            <TableCell className="text-zinc-300">{veh.driver_name}</TableCell>
                            <TableCell className="text-zinc-300">{veh.plate_number}</TableCell>
                            <TableCell className="text-zinc-300">{veh.available_seats} / {veh.total_seats}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleViewItem(vid)} className="border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-red-500/50 hover:text-white">
                                  <Eye className="w-4 h-4 mr-1 text-red-400" />
                                  Read
                                </Button>
                                <Button size="sm" onClick={() => openEditVehicle(veh)} className="border border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700">
                                  <Pencil className="w-4 h-4 mr-1" />
                                  Update
                                </Button>
                                <Button size="sm" onClick={() => handleDelete(vid)} className="border border-red-800/60 bg-red-950/50 text-red-300 hover:bg-red-600 hover:text-white">
                                  <Trash2 className="w-4 h-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )
                  ) : trips.length === 0 ? (
                    <TableRow className="border-zinc-800/80">
                      <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                        No trips found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    trips.map((trip) => {
                      const tid = trip.trip_id ?? trip.id!;
                      return (
                        <TableRow key={tid} className="border-zinc-800/80 hover:bg-red-950/20">
                          <TableCell className="font-semibold text-red-400">#{tid}</TableCell>
                          <TableCell className="text-zinc-100">Vehicle #{trip.vehicle_id}</TableCell>
                          <TableCell className="text-zinc-300">{trip.departure_date}</TableCell>
                          <TableCell className="text-zinc-300">{trip.expected_arrival}</TableCell>
                          <TableCell className="text-zinc-300">{trip.actual_arrival}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleViewItem(tid)} className="border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-red-500/50 hover:text-white">
                                <Eye className="w-4 h-4 mr-1 text-red-400" />
                                Read
                              </Button>
                              <Button size="sm" onClick={() => openEditTrip(trip)} className="border border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700">
                                <Pencil className="w-4 h-4 mr-1" />
                                Update
                              </Button>
                              <Button size="sm" onClick={() => handleDelete(tid)} className="border border-red-800/60 bg-red-950/50 text-red-300 hover:bg-red-600 hover:text-white">
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
