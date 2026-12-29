
import "reflect-metadata";

import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../src/app";

describe("Authentication API", () => {
    describe("POST /api/auth/login - Request validation", () => {

        it("AUTH-01: should reject missing credentials", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({});

            expect(response.status).toBe(400);

            expect(response.body).toEqual({
                message: "Email and password are required",
            });
        });

        it("AUTH-02: should reject missing email", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    password: "TestPassword123!",
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-03: should reject missing password", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    email: "owner@example.test",
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-04: should reject an empty email", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    email: "",
                    password: "TestPassword123!",
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-05: should reject an empty password", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    email: "owner@example.test",
                    password: "",
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-06: should reject a whitespace-only email", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    email: "   ",
                    password: "TestPassword123!",
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-07: should reject a non-string email", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    email: 12345,
                    password: "TestPassword123!",
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-08: should reject a non-string password", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .send({
                    email: "owner@example.test",
                    password: 12345,
                });

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Email and password are required"
            );
        });

        it("AUTH-09: should reject malformed JSON", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .set("Content-Type", "application/json")
                .send('{"email":');

            expect(response.status).toBe(400);

            expect(response.body.message).toBe(
                "Invalid JSON request body"
            );
        });

    });
});
