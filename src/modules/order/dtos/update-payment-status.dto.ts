import { IsEnum, IsNotEmpty } from "class-validator";
import { PaymentStatus } from "generated/prisma/enums";

export class UpdatePaymentStatusDto {

    @IsEnum(PaymentStatus)
    @IsNotEmpty()
    payment_status: PaymentStatus;
}
