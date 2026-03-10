import { authFetch } from "./auth";

const BASE = "/api";

export const getGroups = async () => {
    const res = await fetch(`${BASE}/groups/`);
    return res.json();
};

export const getGroup = async (id) => {
    const res = await fetch(`${BASE}/groups/${id}`);
    return res.json();
};

export const createGroup = async (payload) => {
    const res = await authFetch(`${BASE}/groups/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return res.json();
};

export const addMember = async (groupId, memberId) => {
    const res = await authFetch(`${BASE}/groups/${groupId}/add_member`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: memberId }),
    });
    return res.json();
};

export const removeMember = async (groupId, memberId) => {
    const res = await authFetch(`${BASE}/groups/${groupId}/remove_member`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: memberId }),
    });
    return res.json();
};

export const setActiveBook = async (groupId, bookId) => {
    const res = await authFetch(`${BASE}/groups/${groupId}/set_active_book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book_id: bookId }),
    });
    return res.json();
};

export const getGroupVotes = async (groupId) => {
    const res = await fetch(`${BASE}/groups/${groupId}/votes`);
    return res.json();
};

export const createVote = async (groupId, payload) => {
    const res = await authFetch(`${BASE}/groups/${groupId}/votes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to create vote");
    }
    return res.json();
};

export const castVote = async (groupId, voteId, payload) => {
    const res = await authFetch(`${BASE}/groups/${groupId}/votes/${voteId}/cast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to cast vote");
    }
    return res.json();
};

export const closeVote = async (groupId, voteId) => {
    const res = await authFetch(`${BASE}/groups/${groupId}/votes/${voteId}/close`, {
        method: "POST",
    });
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to close vote");
    }
    return res.json();
};
