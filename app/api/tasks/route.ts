import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
// Import models in order to ensure proper registration
import Admin from '@/models/Admin';
import User from '@/models/User';
import Task from '@/models/Task';
import { parseCookies, verifyAccessToken } from '@/lib/auth';

// GET all tasks (admin sees all, users see only their tasks)
export async function GET(request: NextRequest) {
  try {
    const cookies = parseCookies(request.headers.get('cookie'));
    const token = cookies.accessToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyAccessToken(token);
    await connectDB();
    
    // Ensure Admin model is registered before querying
    if (!Admin || !User || !Task) {
      throw new Error('Models not properly loaded');
    }

    let tasks;
    if (decoded.role === 'admin') {
      // Admin sees all tasks with user details
      tasks = await Task.find({})
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
    } else {
      // Regular user sees only their assigned tasks (no populate to avoid schema issues)
      tasks = await Task.find({ assignedTo: decoded.id })
        .sort({ createdAt: -1 })
        .lean();
    }

    return NextResponse.json(
      {
        success: true,
        count: tasks.length,
        tasks
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get tasks error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new task (admin only)
export async function POST(request: NextRequest) {
  try {
    const cookies = parseCookies(request.headers.get('cookie'));
    const token = cookies.accessToken;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyAccessToken(token);

    if (decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, category, assignedTo, priority, dueDate } = body;

    // Validation
    if (!title || !description || !category || !assignedTo) {
      return NextResponse.json(
        { error: 'Title, description, category, and assignedTo are required' },
        { status: 400 }
      );
    }

    await connectDB();

    // Verify user exists
    const user = await User.findById(assignedTo);
    if (!user) {
      return NextResponse.json(
        { error: 'Assigned user not found' },
        { status: 404 }
      );
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      category,
      assignedTo,
      createdBy: decoded.id,
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : undefined
    });

    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');

    return NextResponse.json(
      {
        success: true,
        message: 'Task created successfully',
        task: populatedTask
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create task error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
