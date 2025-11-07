import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Task from '@/models/Task';
import Admin from '@/models/Admin';
import { parseCookies, verifyAccessToken } from '@/lib/auth';

// GET single task
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const task = await Task.findById(id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // Check permission: admin can see all, user can only see their own
    if (decoded.role !== 'admin' && task.assignedTo._id.toString() !== decoded.id) {
      return NextResponse.json(
        { error: 'Forbidden - You can only view your own tasks' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        task
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Get task error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update task
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
    const body = await request.json();

    await connectDB();

    const { id } = await context.params;
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // Admin can update everything, user can only update submission
    if (decoded.role === 'admin') {
      // Admin updates
      const { title, description, status, priority, dueDate, assignedTo } = body;
      
      if (title) task.title = title;
      if (description) task.description = description;
      if (status) task.status = status;
      if (priority) task.priority = priority;
      if (dueDate) task.dueDate = new Date(dueDate);
      if (assignedTo) task.assignedTo = assignedTo;

      if (status === 'completed' && !task.completedAt) {
        task.completedAt = new Date();
      }
    } else {
      // User can only update their own task's submission
      if (task.assignedTo.toString() !== decoded.id) {
        return NextResponse.json(
          { error: 'Forbidden - You can only update your own tasks' },
          { status: 403 }
        );
      }

  const { status, submissionFiles } = body;

      if (status) task.status = status;
      if (submissionFiles) task.submissionFiles = submissionFiles;

      if (status === 'completed' && !task.completedAt) {
        task.completedAt = new Date();
      }
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');

    return NextResponse.json(
      {
        success: true,
        message: 'Task updated successfully',
        task: updatedTask
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Update task error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE task (admin only)
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    await connectDB();
    
    const { id } = await context.params;
    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Task deleted successfully'
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Delete task error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
