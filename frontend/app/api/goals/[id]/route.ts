import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { Goal } from "@/types/goal";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const GOALS_FILE = path.join(DATA_DIR, "goals.json");

// Read goals from file
async function readGoals(): Promise<Goal[]> {
  try {
    const data = await fs.readFile(GOALS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Write goals to file
async function writeGoals(goals: Goal[]): Promise<void> {
  await fs.writeFile(GOALS_FILE, JSON.stringify(goals, null, 2), "utf-8");
}

// GET - Retrieve a specific goal
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const goals = await readGoals();
    const goal = goals.find((g) => g.id === id);
    
    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }
    
    return NextResponse.json(goal);
  } catch {
    console.error("Error reading goal");
    return NextResponse.json(
      { error: "Failed to read goal" },
      { status: 500 }
    );
  }
}

// PATCH - Update a specific goal
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates = await request.json();
    const goals = await readGoals();
    const goalIndex = goals.findIndex((g) => g.id === id);
    
    if (goalIndex === -1) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }
    
    goals[goalIndex] = { ...goals[goalIndex], ...updates };
    await writeGoals(goals);
    
    return NextResponse.json(goals[goalIndex]);
  } catch {
    console.error("Error updating goal");
    return NextResponse.json(
      { error: "Failed to update goal" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a specific goal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const goals = await readGoals();
    const filteredGoals = goals.filter((g) => g.id !== id);
    
    if (filteredGoals.length === goals.length) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }
    
    await writeGoals(filteredGoals);
    return NextResponse.json({ success: true });
  } catch {
    console.error("Error deleting goal");
    return NextResponse.json(
      { error: "Failed to delete goal" },
      { status: 500 }
    );
  }
}

