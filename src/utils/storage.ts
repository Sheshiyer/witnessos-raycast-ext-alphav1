import { LocalStorage } from "@raycast/api";

export async function persistServerDetails(data: { engines: any; healthStatus: any }) {
  try {
    await LocalStorage.setItem("server_details", JSON.stringify(data));
    return { success: true };
  } catch (error) {
    console.error("Failed to persist server details:", error);
    return { success: false, error };
  }
}