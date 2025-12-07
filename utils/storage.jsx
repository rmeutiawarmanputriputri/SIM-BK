    // utils/storage.js

    export const addToWishlist = (book) => {
    const wishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    if (!wishlist.find((b) => b.id === book.id)) {
    wishlist.push(book);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    }
    };

    export const getWishlist = () => {
    return JSON.parse(localStorage.getItem("wishlist") || "[]");
    };

    export const removeFromWishlist = (bookId) => {
    const wishlist = getWishlist().filter((b) => b.id !== bookId);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    };

    export const addToCollections = (book) => {
    const collections = JSON.parse(localStorage.getItem("collections") || "[]");
    if (!collections.find((b) => b.id === book.id)) {
    collections.push(book);
    localStorage.setItem("collections", JSON.stringify(collections));
    }
    };

    export const getCollections = () => {
    return JSON.parse(localStorage.getItem("collections") || "[]");
    };

    export const removeFromCollections = (bookId) => {
    const collections = getCollections().filter((b) => b.id !== bookId);
    localStorage.setItem("collections", JSON.stringify(collections));
    };
