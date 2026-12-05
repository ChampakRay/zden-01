import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/axios";

function Generate() {
    const navigate = useNavigate();
    const location = useLocation();

    /*
     * Read navigation state once when the component is created.
     * This supports Edit Prompt / Regenerate without using
     * synchronous setState calls inside useEffect.
     */
    const navigationState = location.state || {};

    const [products, setProducts] = useState([]);
    const [models, setModels] = useState([]);
    

    const [selectedProduct, setSelectedProduct] = useState(
        navigationState.productId
            ? String(navigationState.productId)
            : ""
    );

    const [selectedModel, setSelectedModel] = useState(
        navigationState.modelId
            ? String(navigationState.modelId)
            : ""
    );

    const [prompt, setPrompt] = useState(
        navigationState.prompt || ""
    );

    const [aspectRatio, setAspectRatio] = useState(
        navigationState.aspectRatio || "1:1"
    );

    const [outputQuality, setOutputQuality] = useState(
        navigationState.outputQuality || "high"
    );

    const [referenceImages, setReferenceImages] =
        useState(
            navigationState.referenceImages || []
        );

    const [generations, setGenerations] = useState([]);
    const [numberOfImages, setNumberOfImages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [suggestionError, setSuggestionError] = useState(null);

    const BACKEND_URL =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
        ? "http://127.0.0.1:8000"
        : window.location.origin;

    /*
     * Load products and AI models.
     */
    useEffect(() => {
        let cancelled = false;

        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [
                    productsResponse,
                    modelsResponse,
                ] = await Promise.all([
                    api.get("/products"),
                    api.get("/ai-models"),
                ]);

                if (cancelled) {
                    return;
                }

                const productsData =
                    productsResponse.data.data;

                const modelsData =
                    modelsResponse.data.data;

                setProducts(
                    Array.isArray(productsData)
                        ? productsData
                        : productsData?.data || []
                );

                setModels(
                    Array.isArray(modelsData)
                        ? modelsData
                        : modelsData?.data || []
                );
            } catch (loadError) {
                console.error(
                    "Failed to load generation data:",
                    loadError
                );

                if (!cancelled) {
                    setError(
                        loadError.response?.data?.message ||
                            "Unable to load products and AI models."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            cancelled = true;
        };
    }, []);

    /*
     * Poll the generation while it is pending
     * or processing.
     */

        
useEffect(() => {
    const pendingGenerations = generations.filter(
        (item) =>
            item.status === "pending" ||
            item.status === "processing"
    );

    if (pendingGenerations.length === 0) {
        return;
    }

    let cancelled = false;
    let timer = null;

    const pollGenerations = async () => {
        try {
            const results = await Promise.allSettled(
                pendingGenerations.map(async (item) => {
                    const response = await api.get(
                        `/generations/${item.id}`
                    );

                    return response.data.data;
                })
            );

            if (cancelled) {
                return;
            }

            const updatedGenerations = results
                .filter((result) => result.status === "fulfilled")
                .map((result) => result.value);

            const mergedGenerations = generations.map((item) => {
                const updated = updatedGenerations.find(
                    (result) => String(result.id) === String(item.id)
                );

                return updated || item;
            });

            const hasChanges = mergedGenerations.some(
                (item, index) =>
                    item.status !== generations[index].status ||
                    item.output_image_path !== generations[index].output_image_path ||
                    item.error_message !== generations[index].error_message
            );

            if (hasChanges) {
                setGenerations(mergedGenerations);

                const stillPending = mergedGenerations.some(
                    (item) =>
                        item.status === "pending" ||
                        item.status === "processing"
                );

                if (!stillPending) {
                    const completedCount = mergedGenerations.filter(
                        (item) => item.status === "completed"
                    ).length;

                    const failedCount = mergedGenerations.filter(
                        (item) => item.status === "failed"
                    ).length;

                    setGenerating(false);

                    if (failedCount > 0) {
                        setError(
                            `${completedCount} image(s) succeeded and ${failedCount} failed.`
                        );

                        setSuccess(
                            completedCount > 0
                                ? `${completedCount} image(s) generated successfully.`
                                : ""
                        );
                    } else {
                        setError("");
                        setSuccess(
                            `${completedCount} image(s) generated successfully.`
                        );
                    }

                    return;
                }
            }
        } catch (pollError) {
            console.error(
                "Generation status polling failed:",
                pollError
            );
        }

        if (!cancelled) {
            timer = setTimeout(pollGenerations, 3000);
        }
    };

    timer = setTimeout(pollGenerations, 2000);

    return () => {
        cancelled = true;

        if (timer) {
            clearTimeout(timer);
        }
    };
}, [generations]);



    const currentModel = useMemo(() => {
        return models.find(
            (model) =>
                String(model.id) ===
                String(selectedModel)
        );
    }, [models, selectedModel]);

    const currentProduct = useMemo(() => {
        return products.find(
            (product) =>
                String(product.id) ===
                String(selectedProduct)
        );
    }, [products, selectedProduct]);

    const handleSuggestPrompts = async () => {
    if (!selectedProduct || !prompt.trim()) {
        return;
    }

    setLoadingSuggestions(true);
    setSuggestionError(null);

    try {
        const response = await api.post("/prompt-suggestions", {
            product_id: selectedProduct,
            prompt: prompt.trim(),
        });

        setSuggestions(response.data.suggestions || []);
    } catch (error) {
        setSuggestionError(
            error.response?.data?.message ||
            "Could not generate suggestions. Please try again."
        );

        setSuggestions([]);
    } finally {
        setLoadingSuggestions(false);
    }
    };

    /*
     * Upload reference images.
     */
    const handleReferenceImages = async (event) => {
        const files = Array.from(
            event.target.files || []
        );

        if (!files.length) {
            return;
        }

        setError("");
        setSuccess("");

        /*
         * Maximum 16 reference images.
         */
        const remainingSlots =
            16 - referenceImages.length;

        if (remainingSlots <= 0) {
            setError(
                "You can upload a maximum of 16 reference images."
            );

            event.target.value = "";
            return;
        }

        const filesToUpload = files.slice(
            0,
            remainingSlots
        );

        if (files.length > remainingSlots) {
            setError(
                `You can only add ${remainingSlots} more reference image${
                    remainingSlots === 1
                        ? ""
                        : "s"
                }.`
            );
        }

        const validFiles = filesToUpload.filter(
            (file) => {
                const validType = [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                ].includes(file.type);

                const validSize =
                    file.size <=
                    10 * 1024 * 1024;

                return (
                    validType &&
                    validSize
                );
            }
        );

        if (
            validFiles.length !==
            filesToUpload.length
        ) {
            setError(
                "Only JPG, PNG, or WEBP images up to 10MB are allowed."
            );
        }

        if (!validFiles.length) {
            event.target.value = "";
            return;
        }

        try {
            const uploadedImages = [];

            for (const file of validFiles) {
                const formData = new FormData();

                formData.append(
                    "image",
                    file
                );

                const response =
                    await api.post(
                        "/uploads/reference-image",
                        formData,
                        {
                            headers: {
                                "Content-Type":
                                    "multipart/form-data",
                            },
                        }
                    );

                const image =
                    response.data.data;

                uploadedImages.push(image);
            }

            setReferenceImages(
                (previous) => [
                    ...previous,
                    ...uploadedImages,
                ]
            );

            if (
                uploadedImages.length > 0
            ) {
                setError("");
                setSuccess(
                    `${uploadedImages.length} reference image${
                        uploadedImages.length ===
                        1
                            ? ""
                            : "s"
                    } added successfully.`
                );
            }
        } catch (uploadError) {
            console.error(
                "Reference image upload failed:",
                uploadError
            );

            setError(
                uploadError.response?.data
                    ?.message ||
                    "Unable to upload reference image."
            );
        }

        event.target.value = "";
    };

    /*
     * Remove reference image.
     */
    const removeReferenceImage = (
        index
    ) => {
        setReferenceImages(
            (previous) =>
                previous.filter(
                    (_, imageIndex) =>
                        imageIndex !== index
                )
        );
    };

    /*
     * Generate image.
     */
    const handleGenerate = async (
        event
    ) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setGenerations([]);

        if (!selectedProduct) {
            setError(
                "Please select a product."
            );
            return;
        }

        if (!selectedModel) {
            setError(
                "Please select an AI model."
            );
            return;
        }

        if (!prompt.trim()) {
            setError(
                "Please enter a prompt."
            );
            return;
        }

        if (!referenceImages.length) {
            setError(
                "Please upload at least one reference image."
            );
            return;
        }

        try {
            setGenerating(true);

            const response =
                await api.post(
                    "/generations",
                    {
                        product_id:
                            Number(
                                selectedProduct
                            ),

                        ai_model_id:
                            Number(
                                selectedModel
                            ),

                        prompt:
                            prompt.trim(),

                        number_of_images:
                            numberOfImages,

                        aspect_ratio:
                            aspectRatio,

                        output_quality:
                            outputQuality,

                        reference_images:
                            referenceImages.map(
                                (image) => ({
                                    path:
                                        image.path,

                                    original_filename:
                                        image.original_filename,

                                    mime_type:
                                        image.mime_type,

                                    size_bytes:
                                        image.size_bytes,
                                })
                            ),
                    }
                );

            
            const createdGenerations =
                response.data.generations || [response.data.data];

            setGenerations(createdGenerations);

            const pendingCount = createdGenerations.filter(
                (item) =>
                    item.status === "pending" ||
                    item.status === "processing"
            ).length;

            const completedCount = createdGenerations.filter(
                (item) => item.status === "completed"
            ).length;

            const failedCount = createdGenerations.filter(
                (item) => item.status === "failed"
            ).length;

            if (pendingCount > 0) {
                setSuccess(
                    `${createdGenerations.length} image generation request(s) submitted.`
                );
            } else {
                setGenerating(false);

                if (failedCount > 0) {
                    setError(
                        `${completedCount} image(s) succeeded and ${failedCount} failed.`
                    );
                } else {
                    setSuccess(
                        `${completedCount} image(s) generated successfully.`
                    );
                }
            }
        }
        catch (generationError) {
            console.error(
                "Generation failed:",
                generationError
            );

            setGenerating(false);

            setError(
                generationError.response?.data
                    ?.error ||
                    generationError.response?.data
                        ?.message ||
                    "Unable to create generation."
            );
        }
    };

    /*
     * Output quality description.
     */
    const qualityDescription =
        useMemo(() => {
            if (
                outputQuality ===
                "standard"
            ) {
                return {
                    title:
                        "Standard quality",
                    description:
                        "Faster generation with optimized resolution.",
                };
            }

            if (
                outputQuality ===
                "high"
            ) {
                return {
                    title:
                        "High quality",
                    description:
                        "Higher-quality output with resolution matched to your reference image where supported.",
                };
            }

            return {
                title:
                    "Ultra / 4K",
                description:
                    "AI upscaling will be available in a future version.",
            };
        }, [outputQuality]);

    /*
     * Generated image URL.
     */
    

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl">
                <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-black" />

                    <p className="mt-4 text-sm text-gray-500">
                        Loading generation options...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-950">
                    Generate Product Image
                </h1>

                <p className="mt-2 text-gray-600">
                    Create professional product
                    imagery using AI.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Success */}
            {success && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                {/* Main form */}
                <form
                    onSubmit={
                        handleGenerate
                    }
                    className="space-y-6"
                >
                    {/* Product */}
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Product
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Choose the product you
                            want to generate an
                            image for.
                        </p>

                        <select
                            value={
                                selectedProduct
                            }
                            onChange={(event) => {
                            setSelectedProduct(event
                                .target
                                .value);
                            setSuggestions([]);
                            }
                            }
                            disabled={
                                generating
                            }
                            className="mt-4 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-black disabled:cursor-not-allowed disabled:bg-gray-100"
                        >
                            <option value="">
                                Select a product
                            </option>

                            {products.map(
                                (
                                    product
                                ) => (
                                    <option
                                        key={
                                            product.id
                                        }
                                        value={
                                            product.id
                                        }
                                    >
                                        {
                                            product.name
                                        }
                                    </option>
                                )
                            )}
                        </select>

                        {currentProduct?.description && (
                            <p className="mt-2 text-xs text-gray-500">
                                {
                                    currentProduct.description
                                }
                            </p>
                        )}
                    </section>

                    
                    {/* Prompt */}
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Prompt
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Describe the product image
                            you want the AI to create.
                        </p>

                        <textarea
                            value={prompt}
                            onChange={(
                                event
                            ) =>
                                setPrompt(
                                    event
                                        .target
                                        .value
                                )
                            }
                            disabled={
                                generating
                            }
                            rows={6}
                            maxLength={5000}
                            placeholder="Describe the desired product image..."
                            className="mt-4 w-full resize-none rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-black disabled:cursor-not-allowed disabled:bg-gray-100"
                        />

                        {/* Suggest Prompts Button */}
                        <div className="mt-3 flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleSuggestPrompts}
                                disabled={
                                    !selectedProduct ||
                                    !prompt.trim() ||
                                    loadingSuggestions ||
                                    generating
                                }
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loadingSuggestions
                                    ? "Generating suggestions..."
                                    : "Suggest better prompts"}
                            </button>

                            {!selectedProduct && (
                                <span className="text-xs text-gray-400">
                                    Select a product first
                                </span>
                            )}
                        </div>

                        <div className="mt-2 flex justify-end">
                            <span className="text-xs text-gray-400">
                                {
                                    prompt.length
                                }
                                /5000
                            </span>
                        </div>
                    </section>

                    {suggestionError && (
                    <p className="mt-2 text-xs text-red-600">
                        {suggestionError}
                    </p>
                     )}

                     {suggestions.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {suggestions.map((suggestion, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => {
                                        setPrompt(suggestion);
                                        setSuggestions([]);
                                    }}
                                    disabled={generating}
                                    className="rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-left text-xs text-gray-700 transition hover:border-black hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                        )}

                    {/* Product & Image Settings */}
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Product &amp; Image
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Configure the image that
                            should be generated.
                        </p>

                        {/* Aspect Ratio */}
                        <div className="mt-5">
                            <label className="block text-sm font-medium text-gray-900">
                                Aspect Ratio
                            </label>

                            <div className="mt-3 grid grid-cols-3 gap-3">
                                {[
                                    "1:1",
                                    "16:9",
                                    "9:16",
                                ].map(
                                    (
                                        ratio
                                    ) => (
                                        <button
                                            key={
                                                ratio
                                            }
                                            type="button"
                                            onClick={() =>
                                                setAspectRatio(
                                                    ratio
                                                )
                                            }
                                            disabled={
                                                generating
                                            }
                                            className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                                                aspectRatio ===
                                                ratio
                                                    ? "border-black bg-black text-white"
                                                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                                            } disabled:cursor-not-allowed disabled:opacity-50`}
                                        >
                                            {
                                                ratio
                                            }
                                        </button>
                                    )
                                )}
                            </div>
                        </div>


                        {/* Number of Images */}
                        <div className="mt-6 border-t border-gray-100 pt-6">
                            <label className="block text-sm font-medium text-gray-900">
                                Number of Images
                            </label>

                            <p className="mt-1 text-xs text-gray-500">
                                Choose how many images you want to generate.
                            </p>

                            <div className="mt-3 grid grid-cols-4 gap-3">
                                {[1, 2, 3, 4].map((count) => (
                                    <button
                                        key={count}
                                        type="button"
                                        onClick={() => setNumberOfImages(count)}
                                        disabled={generating}
                                        className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                                            numberOfImages === count
                                                ? "border-black bg-black text-white"
                                                : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                                        } disabled:cursor-not-allowed disabled:opacity-50`}
                                    >
                                        {count}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </section>

                    {/* Reference Images */}
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Reference Image
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Use an existing image
                                    to guide the
                                    generation.
                                </p>
                            </div>

                            <span className="text-xs text-gray-400">
                                {
                                    referenceImages.length
                                }{" "}
                                added
                            </span>
                        </div>

                        <div className="mt-4">
                            <label
                                htmlFor="reference-images"
                                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 px-6 py-10 text-center transition hover:border-gray-500 ${
                                    generating
                                        ? "pointer-events-none opacity-50"
                                        : ""
                                }`}
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600">
                                    +
                                </div>

                                <p className="mt-3 text-sm font-medium text-gray-700">
                                    Add reference
                                    image
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    JPG, PNG or WebP
                                </p>

                                <input
                                    id="reference-images"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    onChange={
                                        handleReferenceImages
                                    }
                                    className="hidden"
                                    disabled={
                                        generating
                                    }
                                />
                            </label>
                        </div>

                        {referenceImages.length >
                            0 && (
                            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                                {referenceImages.map(
                                    (
                                        image,
                                        index
                                    ) => (
                                        <div
                                            key={`${image.path}-${index}`}
                                            className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                                        >
                                            <img
                                                src={`${BACKEND_URL}/storage/${image.path}`}
                                                alt={
                                                    image.original_filename ||
                                                    "Reference image"
                                                }
                                                className="aspect-square w-full object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeReferenceImage(
                                                        index
                                                    )
                                                }
                                                disabled={
                                                    generating
                                                }
                                                className="absolute right-2 top-2 rounded-full bg-black/75 px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100 disabled:cursor-not-allowed"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    )
                                )}
                            </div>
                        )}
                    </section>

                    {/* AI Model */}
                    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900">
                            AI Model
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Choose which image generation
                            model should process your
                            request.
                        </p>

                        <label
                            htmlFor="ai-model"
                            className="mt-4 block text-sm font-medium text-gray-900"
                        >
                            Model
                        </label>

                        <select
                            id="ai-model"
                            value={
                                selectedModel
                            }
                            onChange={(
                                event
                            ) =>
                                setSelectedModel(
                                    event
                                        .target
                                        .value
                                )
                            }
                            disabled={
                                generating
                            }
                            className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-black disabled:cursor-not-allowed disabled:bg-gray-100"
                        >
                            <option value="">
                                Select an AI model
                            </option>

                            {models.map(
                                (model) => (
                                    <option
                                        key={
                                            model.id
                                        }
                                        value={
                                            model.id
                                        }
                                    >
                                        {
                                            model.name
                                        }
                                    </option>
                                )
                            )}
                        </select>

                        {currentModel && (
                            <div className="mt-4 rounded-xl border border-gray-200 p-4">
                                <p className="text-sm font-medium text-gray-900">
                                    {
                                        currentModel.name
                                    }
                                </p>

                                {currentModel.provider && (
                                    <p className="mt-1 text-xs text-gray-500">
                                        {
                                            currentModel.provider
                                        }
                                    </p>
                                )}

                                {currentModel.description && (
                                    <p className="mt-2 text-xs leading-5 text-gray-500">
                                        {
                                            currentModel.description
                                        }
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Output Quality */}
                        <div className="mt-6 border-t border-gray-100 pt-6">
                            <label
                                htmlFor="output-quality"
                                className="block text-sm font-semibold text-gray-900"
                            >
                                Output Quality
                            </label>

                            <p className="mt-1 text-xs text-gray-500">
                                Choose the quality and
                                resolution of your
                                generated image.
                            </p>

                            <select
                                id="output-quality"
                                value={
                                    outputQuality
                                }
                                onChange={(
                                    event
                                ) =>
                                    setOutputQuality(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                disabled={
                                    generating
                                }
                                className="mt-3 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-black disabled:cursor-not-allowed disabled:bg-gray-100"
                            >
                                <option value="standard">
                                    Standard — Fast &amp;
                                    Optimized
                                </option>

                                <option value="high">
                                    High Quality —
                                    Recommended
                                </option>

                                <option
                                    value="ultra"
                                    disabled
                                >
                                    Ultra / 4K —
                                    Coming Soon
                                </option>
                            </select>

                            <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                                <p className="text-xs font-semibold text-gray-700">
                                    {
                                        qualityDescription.title
                                    }
                                </p>

                                <p className="mt-1 text-xs leading-5 text-gray-500">
                                    {
                                        qualityDescription.description
                                    }
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Generate */}
                    <button
                        type="submit"
                        disabled={
                            generating ||
                            !selectedProduct ||
                            !selectedModel ||
                            !prompt.trim() ||
                            !referenceImages.length
                        }
                        className="w-full rounded-xl bg-black px-5 py-4 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {generating
                            ? "Generating..."
                            : "✨ Generate Image"}
                    </button>
                </form>
                
                {/* Generation Results */}
                <aside className="lg:sticky lg:top-6 lg:self-start">
                    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 px-5 py-4">
                            <h2 className="font-semibold text-gray-900">
                                Generated Images ({generations.length})
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Each generated image has its own status and details.
                            </p>
                        </div>

                        <div className="space-y-4 p-5">
                            {generations.length === 0 ? (
                                <div className="flex min-h-[300px] items-center justify-center text-center">
                                    <div>
                                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-xl">
                                            ✦
                                        </div>

                                        <p className="mt-4 text-sm font-medium text-gray-700">
                                            Ready to generate
                                        </p>

                                        <p className="mt-2 text-xs text-gray-500">
                                            Select your options and generate product images.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                generations.map((item, index) => {
                                    const imageUrl = item.output_image_path
                                        ? `${BACKEND_URL}/storage/${item.output_image_path}`
                                        : null;

                                    return (
                                        <div
                                            key={item.id}
                                            className="overflow-hidden rounded-xl border border-gray-200"
                                        >
                                            <div className="bg-gray-50 p-3">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm font-medium text-gray-800">
                                                        Image {index + 1}
                                                    </p>

                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                            item.status === "completed"
                                                                ? "bg-green-100 text-green-700"
                                                                : item.status === "failed"
                                                                ? "bg-red-100 text-red-700"
                                                                : "bg-yellow-100 text-yellow-700"
                                                        }`}
                                                    >
                                                        {item.status}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="p-3">
                                                {item.status === "completed" && imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={`Generated product ${index + 1}`}
                                                        className="max-h-[350px] w-full rounded-lg object-contain"
                                                    />
                                                ) : item.status === "failed" ? (
                                                    <p className="py-8 text-center text-sm text-red-600">
                                                        {item.error_message || "Generation failed."}
                                                    </p>
                                                ) : (
                                                    <div className="flex min-h-[180px] items-center justify-center text-sm text-gray-500">
                                                        {item.status === "processing"
                                                            ? "Generating image..."
                                                            : "Waiting for generation..."}
                                                    </div>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(`/generations/${item.id}`)
                                                    }
                                                    className="mt-3 w-full rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800"
                                                >
                                                    View Generation
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </aside>

            </div>
        </div>
    );
}

export default Generate;