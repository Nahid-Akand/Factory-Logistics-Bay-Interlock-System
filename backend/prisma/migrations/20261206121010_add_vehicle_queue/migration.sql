-- CreateTable
CREATE TABLE "QueueEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "direction" TEXT NOT NULL,
    "arrivalTime" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vehicleId" TEXT NOT NULL,
    "junctionId" TEXT NOT NULL,
    CONSTRAINT "QueueEntry_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "QueueEntry_junctionId_fkey" FOREIGN KEY ("junctionId") REFERENCES "Junction" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "QueueEntry_junctionId_direction_arrivalTime_idx" ON "QueueEntry"("junctionId", "direction", "arrivalTime");

-- CreateIndex
CREATE UNIQUE INDEX "QueueEntry_vehicleId_junctionId_key" ON "QueueEntry"("vehicleId", "junctionId");
