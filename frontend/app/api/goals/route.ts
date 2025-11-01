import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { Goal } from "@/types/goal";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const GOALS_FILE = path.join(DATA_DIR, "goals.json");

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error("Error creating data directory:", error);
  }
}

// Read goals from file
async function readGoals(): Promise<Goal[]> {
  try {
    await ensureDataDir();
    const data = await fs.readFile(GOALS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return empty array
    return [];
  }
}

// Write goals to file
async function writeGoals(goals: Goal[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(GOALS_FILE, JSON.stringify(goals, null, 2), "utf-8");
}

// GET - Retrieve all goals
export async function GET() {
  try {
    const goals = await readGoals();
    return NextResponse.json(goals);
  } catch {
    console.error("Error reading goals");
    return NextResponse.json(
      { error: "Failed to read goals" },
      { status: 500 }
    );
  }
}

// POST - Create a new goal
export async function POST(request: NextRequest) {
  try {
    const newGoal: Goal = await request.json();
    const goals = await readGoals();
    goals.push(newGoal);
    await writeGoals(goals);
    return NextResponse.json(newGoal, { status: 201 });
  } catch {
    console.error("Error creating goal");
    return NextResponse.json(
      { error: "Failed to create goal" },
      { status: 500 }
    );
  }
}

// PUT - Update all goals (bulk update)
export async function PUT(request: NextRequest) {
  try {
    const goals: Goal[] = await request.json();
    await writeGoals(goals);
    return NextResponse.json({ success: true });
  } catch {
    console.error("Error updating goals");
    return NextResponse.json(
      { error: "Failed to update goals" },
      { status: 500 }
    );
  }
}

// DELETE - Delete all goals
export async function DELETE() {
  try {
    await writeGoals([]);
    return NextResponse.json({ success: true });
  } catch {
    console.error("Error deleting goals");
    return NextResponse.json(
      { error: "Failed to delete goals" },
      { status: 500 }
    );
  }
}

