"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchProducts = void 0;
const db_1 = __importDefault(require("../utils/db"));
const searchProducts = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || typeof q !== 'string') {
            res.status(400).json({ error: 'Falta el parámetro de búsqueda "q"' });
            return;
        }
        const searchQuery = q.trim();
        // Buscar por nombre o descripción usando "contains" e "insensitivo a mayúsculas"
        const products = await db_1.default.product.findMany({
            where: {
                isActive: true,
                OR: [
                    { name: { contains: searchQuery, mode: 'insensitive' } },
                    { description: { contains: searchQuery, mode: 'insensitive' } },
                ]
            },
            include: {
                variants: {
                    take: 1
                }
            },
            take: 5 // Limitar a los mejores 5 resultados
        });
        res.status(200).json(products);
    }
    catch (error) {
        console.error('Error in searchProducts:', error);
        res.status(500).json({ error: 'Error interno del servidor al buscar productos' });
    }
};
exports.searchProducts = searchProducts;
