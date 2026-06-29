'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string };

const CreateTicketSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(150),
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
});

const ReplySchema = z.object({
  ticketId: z.string().uuid(),
  message: z.string().min(1, 'Message cannot be empty').max(2000),
  fileUrl: z.string().url().optional(),
});

export async function createTicket(input: {
  subject: string;
  message: string;
}): Promise<ActionResult<{ ticketId: string }>> {
  const user = await requireAuth();

  const parsed = CreateTicketSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const ticket = await prisma.supportTicket.create({
    data: {
      userId: user.id,
      subject: parsed.data.subject,
      messages: {
        create: {
          senderId: user.id,
          message: parsed.data.message,
        },
      },
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'created_ticket',
      entity: 'support_ticket',
      entityId: ticket.id,
    },
  });

  revalidatePath('/dashboard/support');
  return { success: true, data: { ticketId: ticket.id } };
}

export async function replyToTicket(input: {
  ticketId: string;
  message: string;
  fileUrl?: string;
}): Promise<ActionResult> {
  const user = await requireAuth();

  const parsed = ReplySchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  // Verify ticket access: customer owns it, or admin can reply to any
  const ticket = await prisma.supportTicket.findFirst({
    where: {
      id: parsed.data.ticketId,
      ...(['CUSTOMER'].includes(user.role) ? { userId: user.id } : {}),
    },
  });

  if (!ticket) return { success: false, error: 'Ticket not found.' };
  if (ticket.status === 'CLOSED') return { success: false, error: 'This ticket is closed.' };

  await prisma.ticketMessage.create({
    data: {
      ticketId: parsed.data.ticketId,
      senderId: user.id,
      message: parsed.data.message,
      fileUrl: parsed.data.fileUrl,
    },
  });

  // If admin replied, update status and notify customer
  if (['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    await prisma.supportTicket.update({
      where: { id: parsed.data.ticketId },
      data: { status: 'IN_PROGRESS' },
    });

    await prisma.notification.create({
      data: {
        userId: ticket.userId,
        type: 'SUPPORT_REPLY',
        title: 'Support reply',
        message: `Admin replied to your ticket: "${ticket.subject}"`,
        link: `/dashboard/support/${ticket.id}`,
      },
    });
  }

  revalidatePath(`/dashboard/support/${parsed.data.ticketId}`);
  revalidatePath('/dashboard/support');

  return { success: true };
}

export async function closeTicket(ticketId: string): Promise<ActionResult> {
  const user = await requireAuth();

  const ticket = await prisma.supportTicket.findFirst({
    where: {
      id: ticketId,
      ...(['CUSTOMER'].includes(user.role) ? { userId: user.id } : {}),
    },
  });

  if (!ticket) return { success: false, error: 'Ticket not found.' };

  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status: 'CLOSED' },
  });

  revalidatePath(`/dashboard/support/${ticketId}`);
  revalidatePath('/dashboard/support');

  return { success: true };
}
