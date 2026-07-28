"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDiscount = exports.createDiscount = exports.getDiscounts = void 0;
const db_1 = __importDefault(require("../utils/db"));
const getDiscounts = async (req, res) => {
    try {
        const discounts = await db_1.default.discountRule.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(discounts);
    }
    catch (error) {
        console.error('Error fetching discount rules:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getDiscounts = getDiscounts;
const createDiscount = async (req, res) => {
    try {
        const { code, title, discountType, value, isAutomatic, minSubtotal, bogoProductXId, bogoProductYId, expiresAt, isActive } = req.body;
        if (!title || !discountType || value === undefined) {
            res.status(400).json({ error: 'Faltan campos obligatorios para la regla de descuento.' });
            return;
        }
        const newDiscount = await db_1.default.discountRule.create({
            data: {
                code: code ? code.trim().toUpperCase() : null,
                title: title.trim(),
                discountType,
                value: Number(value),
                isAutomatic: isAutomatic !== undefined ? isAutomatic : false,
                minSubtotal: minSubtotal ? Number(minSubtotal) : null,
                bogoProductXId: bogoProductXId ? Number(bogoProductXId) : null,
                bogoProductYId: bogoProductYId ? Number(bogoProductYId) : null,
                expiresAt: expiresAt ? new Date(expiresAt) : null,
                isActive: isActive !== undefined ? isActive : true
            }
        });
        res.status(201).json(newDiscount);
    }
    catch (error) {
        console.error('Error creating discount rule:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'Ya existe un cupón con este código alfanumérico.' });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createDiscount = createDiscount;
const deleteDiscount = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.discountRule.delete({
            where: { id: Number(id) }
        });
        res.json({ message: 'Regla de descuento eliminada con éxito.' });
    }
    catch (error) {
        console.error('Error deleting discount rule:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.deleteDiscount = deleteDiscount;
