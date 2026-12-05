
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import api from "../../api/axios";

const CATEGORIES = [
    { value: "all", label: "All Images" },
    { value: "mugs", label: "Mugs" },
    { value: "tshirts", label: "T-shirts" },
    { value: "pillows", label: "Pillows" },
    { value: "keychains", label: "Keychains" },
];

function Library() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const isAdmin = user?.role === "admin";

    const [selectedCategory, setSelectedCategory] = useState("all");

    const [uploadCategory, setUploadCategory] = useState("mugs");
    const [selectedFiles, setSelectedFiles] = useState([]);

    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [openMenuId, setOpenMenuId] = useState(null);
    const [imageToDelete, setImageToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const queryClient = useQueryClient();

    const {
        data: images = [],
        isLoading: loading,
        error: loadError,
    } = useQuery({
        queryKey: ["library"],
        queryFn: async () => {
            const response = await api.get("/library");
            return response.data.data || [];
        },
    });

    const handleFileChange = (event) => {
        setSelectedFiles(
            event.target.files.length > 0
                ? [event.target.files[0]]
                : []
        );

        setError("");
        setSuccess("");
    };

    const handleUpload = async (event) => {
        event.preventDefault();

        if (selectedFiles.length !== 1) {
            setError("Please select exactly one image.");
            return;
        }

        const formData = new FormData();

        formData.append("category", uploadCategory);
        formData.append("images[]", selectedFiles[0]);

        try {
            setUploading(true);
            setError("");
            setSuccess("");

            await api.post("/library", formData);

            setSuccess("Images uploaded successfully.");
            setSelectedFiles([]);

            event.target.reset();
            setUploadCategory("mugs");

            await queryClient.invalidateQueries({
                queryKey: ["library"],
            });
        } catch (error) {
            const validationErrors = error.response?.data?.errors;

            if (validationErrors) {
                setError(
                    Object.values(validationErrors)
                        .flat()
                        .join(" ")
                );
            } else {
                setError(
                    error.response?.data?.message ||
                    "Image upload failed."
                );
            }
        } finally {
            setUploading(false);
        }
    };

    const handleUseAsReference = (image) => {
        navigate("/generate", {
            state: {
                referenceImages: [
                    {
                        path: image.path,
                        original_filename: image.original_filename,
                        mime_type: image.mime_type,
                        size_bytes: image.size_bytes,
                    },
                ],
            },
        });
    };

    const handleDownload = async (image) => {
        try {
            const response = await api.get(
                `/library/${image.id}/download`,
                {
                    responseType: "blob",
                }
            );

            const blobUrl = window.URL.createObjectURL(
                response.data
            );

            const link = document.createElement("a");

            link.href = blobUrl;
            link.download = image.original_filename;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            window.URL.revokeObjectURL(blobUrl);
        } catch {
            setError("Unable to download image.");
        }
    };

    // Delete Library image.
    const handleDelete = async () => {
        if (!imageToDelete) {
            return;
        }

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await api.delete(`/library/${imageToDelete.id}`);

            setSuccess("Library image deleted successfully.");
            setImageToDelete(null);

            await queryClient.invalidateQueries({
                queryKey: ["library"],
            });
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete Library image."
            );
        } finally {
            setDeleting(false);
        }
    };

    const filteredImages =
        selectedCategory === "all"
            ? images
            : images.filter(
                (image) => image.category === selectedCategory
            );

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">
                    Library
                </h1>

                <p className="mt-2 text-slate-600">
                    Browse and use ready-made product images
                    as references for your generations.
                </p>
            </div>

            {/* Admin Upload Section */}
            {isAdmin && (
                <div className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Upload Images
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Add images to the shared Library.
                        </p>
                    </div>

                    <form onSubmit={handleUpload} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="uploadCategory"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Category
                                </label>

                                <select
                                    id="uploadCategory"
                                    value={uploadCategory}
                                    onChange={(event) =>
                                        setUploadCategory(event.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                >
                                    {CATEGORIES
                                        .filter((category) => category.value !== "all")
                                        .map((category) => (
                                            <option
                                                key={category.value}
                                                value={category.value}
                                            >
                                                {category.label}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="libraryImages"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Select Images
                                </label>

                                <input
                                    id="libraryImages"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={handleFileChange}
                                    className="block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-600 file:mr-4 file:border-0 file:bg-indigo-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                                />
                            </div>
                        </div>

                        {selectedFiles.length > 0 && (
                            <p className="text-sm text-slate-500">
                                1 image selected
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={uploading}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {uploading ? "Uploading..." : "Upload Images"}
                        </button>
                    </form>
                </div>
            )}

            {/* Messages */}
            {(error || loadError) && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error ||
                        loadError.response?.data?.message ||
                        "Unable to load Library images."}
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                    <button
                        key={category.value}
                        onClick={() =>
                            setSelectedCategory(category.value)
                        }
                        className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                            selectedCategory === category.value
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                        }`}
                    >
                        {category.label}
                    </button>
                ))}
            </div>

            {/* Image Gallery */}
            {loading ? (
                <div className="py-16 text-center text-slate-500">
                    Loading Library images...
                </div>
            ) : filteredImages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <h3 className="font-semibold text-slate-800">
                        No images found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Images uploaded to this category will appear here.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredImages.map((image) => (
                        <div
                            key={image.id}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div className="aspect-square bg-slate-50">
                                <img
                                    src={image.url}
                                    alt={image.original_filename}
                                    className="h-full w-full object-contain p-3"
                                    loading="lazy"
                                />
                            </div>

                            <div className="space-y-3 p-4">
                                <div>
                                    <p
                                        className="truncate text-sm font-semibold text-slate-800"
                                        title={image.original_filename}
                                    >
                                        {image.original_filename}
                                    </p>

                                    <p className="mt-1 text-xs capitalize text-slate-500">
                                        {image.category}
                                    </p>
                                </div>

                                {/* Image Actions */}
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() =>
                                            handleUseAsReference(image)
                                        }
                                        className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                                    >
                                        Use as Reference
                                    </button>

                                    <button
                                        onClick={() => handleDownload(image)}
                                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Download
                                    </button>

                                    {/* Admin-only Three Dot Menu */}
                                    {isAdmin && (
                                        <div className="relative">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setOpenMenuId(
                                                        openMenuId === image.id
                                                            ? null
                                                            : image.id
                                                    )
                                                }
                                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-xl font-bold text-slate-600 hover:bg-slate-100"
                                                title="More options"
                                            >
                                                ⋮
                                            </button>

                                            {openMenuId === image.id && (
                                                <div className="absolute bottom-full right-0 z-20 mb-2 w-36 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setImageToDelete(image);
                                                            setOpenMenuId(null);
                                                        }}
                                                        className="w-full px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            {imageToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <h2 className="text-lg font-semibold text-slate-900">
                            Delete Library Image?
                        </h2>

                        <p className="mt-2 text-sm text-slate-600">
                            Are you sure you want to delete{" "}
                            <span className="font-semibold">
                                {imageToDelete.original_filename}
                            </span>
                            ? This action cannot be undone.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setImageToDelete(null)}
                                disabled={deleting}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={deleting}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete Image"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Library;
