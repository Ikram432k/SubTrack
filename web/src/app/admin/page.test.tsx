import { screen } from "@testing-library/react";
import AdminPage from "./page";
import * as api from "@/lib/api";
import { renderWithClient } from "@/renderWithClient";

jest.mock("@/lib/api");
jest.mock("@/lib/useRequireAuth", ()=>({ useRequireAuth : ()=> true }));

const mockedSummary = api.getAdminSummary as jest.MockedFunction<
    typeof api.getAdminSummary
>

describe("AdminPage",()=>{
    it("shows the totals and the plan breakdown", async()=>{
        mockedSummary.mockResolvedValue({
            totalUsers: 2,
            totalRevenue: 49900,
            paidInvoices: 1,
            activeByPlan: [{ plan: "Pro", billing_cycle: "monthly", active_subscriptions: 1 }],
            revenueByMonth: [{ month: "2026-11", revenue: 49900 }], 
        });

        renderWithClient(<AdminPage/>);
        expect(await screen.findByText("Total users")).toBeInTheDocument();
        expect(screen.getByText("Pro")).toBeInTheDocument();
        expect(screen.getAllByText("₹499").length).toBeGreaterThan(0);
    });

    it("shows the server message when the user is not an admin", async () => {
        mockedSummary.mockRejectedValue(new Error("Admin access required"));

        renderWithClient(<AdminPage />);

        expect(await screen.findByRole("alert")).toHaveTextContent("Admin access required");
    });
})