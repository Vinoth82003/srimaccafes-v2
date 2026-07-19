import { prisma } from '@/lib/prisma';

export interface AdminConfig {
  id: string;
  moqUnits: number;
  smallOrderThresholdUnits: number;
  smallOrderSurchargePaise: number;
  updatedAt: Date;
}

const DEFAULT_CONFIG: Omit<AdminConfig, 'id' | 'updatedAt'> = {
  moqUnits: 100,
  smallOrderThresholdUnits: 100,
  smallOrderSurchargePaise: 0,
};

/**
 * Fetch the singleton AdminConfig, creating it with sane defaults if missing.
 * Returns a plain object (no Prisma Date instance leak) for safe reuse.
 */
export async function getAdminConfig(): Promise<AdminConfig> {
  let config = await prisma.adminConfig.findFirst();
  if (!config) {
    config = await prisma.adminConfig.create({ data: {} });
  }
  return {
    id: config.id,
    moqUnits: config.moqUnits ?? DEFAULT_CONFIG.moqUnits,
    smallOrderThresholdUnits:
      config.smallOrderThresholdUnits ?? DEFAULT_CONFIG.smallOrderThresholdUnits,
    smallOrderSurchargePaise:
      config.smallOrderSurchargePaise ?? DEFAULT_CONFIG.smallOrderSurchargePaise,
    updatedAt: config.updatedAt,
  };
}
