import axios from "axios";

export const triggerCargoes = async (
    shipmentReference: string
) => {
    try {

        await axios.post(
            `${process.env.CARGO_SERVICE_URL}/cargoEs/internal/triggerCargoes/${shipmentReference}`,
            {},
            { timeout: 10000 }
        );


    } catch (err: any) {
        console.error(
            "Cargo trigger failed:",
            err?.response?.data || err.message
        );
    }
};