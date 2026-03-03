import { Client, Account, Databases, ID } from 'appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('69a5b2ce00210438fb37');

export const account = new Account(client);
export const databases = new Databases(client);

// Replace these with your actual IDs from the Appwrite Console after creating them
export const DATABASE_ID = '69a67eca000f8dc32e37'; // Appwrite Database ID
export const COLLECTION_ID = 'todos';   // Appwrite Collection/Table ID

export { ID };
