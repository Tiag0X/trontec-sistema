CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`module` text NOT NULL,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`payload_json` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` text PRIMARY KEY NOT NULL,
	`companyId` text,
	`name` text NOT NULL,
	`document` text,
	`contactName` text,
	`phone` text,
	`email` text,
	`zipCode` text,
	`street` text,
	`number` text,
	`complement` text,
	`neighborhood` text,
	`city` text,
	`state` text,
	`contracts` text DEFAULT '[]',
	`systems` text,
	`status` text DEFAULT 'active',
	`notes` text,
	`representativeName` text,
	`representativeCpf` text,
	`representativeRole` text,
	`managerType` text DEFAULT 'resident',
	`professionalManagerId` text,
	`professionalCompanyId` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`professionalManagerId`) REFERENCES `professional_managers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`professionalCompanyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` text PRIMARY KEY NOT NULL,
	`legalName` text NOT NULL,
	`tradeName` text NOT NULL,
	`document` text,
	`contact` text,
	`street` text,
	`number` text,
	`complement` text,
	`neighborhood` text,
	`city` text,
	`state` text,
	`zipCode` text,
	`representativeName` text,
	`representativeCpf` text,
	`representativeRole` text,
	`notes` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `condominiums` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`contact` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `contracts` (
	`id` text PRIMARY KEY NOT NULL,
	`clientId` text NOT NULL,
	`companyId` text NOT NULL,
	`proposalId` text,
	`type` text,
	`status` text DEFAULT 'draft',
	`version` integer DEFAULT 1,
	`startDate` text,
	`endDate` text,
	`monthlyValue` real,
	`paymentDay` integer,
	`contractTerm` integer,
	`notes` text,
	`payload` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`proposalId`) REFERENCES `proposals`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `devices` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`number` text NOT NULL,
	`responsible` text NOT NULL,
	`department` text NOT NULL,
	`status` text DEFAULT 'ativo',
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `employees` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`document` text,
	`phone` text,
	`email` text,
	`department` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `equipamentos` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text NOT NULL,
	`custoAquisicao` real NOT NULL,
	`vidaUtilMeses` integer NOT NULL,
	`manutencaoMensalPercentual` real NOT NULL,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `extra_approvals` (
	`id` text PRIMARY KEY NOT NULL,
	`extra_entry_id` text NOT NULL,
	`approved_by_user_id` text NOT NULL,
	`approved` integer NOT NULL,
	`justification` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`extra_entry_id`) REFERENCES `extra_entries`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`approved_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `extra_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`employee_id` text NOT NULL,
	`employee_document` text NOT NULL,
	`department` text NOT NULL,
	`responsible_employee_id` text NOT NULL,
	`condominium_id` text NOT NULL,
	`reason_id` text NOT NULL,
	`entry_time` text,
	`exit_time` text,
	`cost_amount` real NOT NULL,
	`billing_amount` real NOT NULL,
	`charge_condominium` integer DEFAULT false NOT NULL,
	`own_transport` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'Pendente' NOT NULL,
	`notes` text,
	`created_by_user_id` text NOT NULL,
	`paid_by_user_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`responsible_employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`condominium_id`) REFERENCES `condominiums`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reason_id`) REFERENCES `reasons`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`paid_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `extra_prices` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`cost_hour` real NOT NULL,
	`sale_hour` real NOT NULL,
	`sale_6h` real NOT NULL,
	`sale_12h` real NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`companyId` text,
	`name` text NOT NULL,
	`email` text,
	`phone` text,
	`contact` text,
	`status` text DEFAULT 'new',
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `legacy_id_map` (
	`id` text PRIMARY KEY NOT NULL,
	`source_system` text NOT NULL,
	`source_table` text NOT NULL,
	`source_id` text NOT NULL,
	`target_table` text NOT NULL,
	`target_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `parametros` (
	`id` text PRIMARY KEY NOT NULL,
	`scope` text DEFAULT 'global',
	`impostosServico` real NOT NULL,
	`margemAlvoServico` real NOT NULL,
	`impostosLocacao` real NOT NULL,
	`margemAlvoLocacao` real NOT NULL,
	`custoCapitalMensal` real NOT NULL,
	`prazoContratoMeses` integer NOT NULL,
	`maoDeObraDireta` real DEFAULT 0 NOT NULL,
	`custosDiretos` real DEFAULT 0 NOT NULL,
	`rateioDespesasFixas` real DEFAULT 0 NOT NULL,
	`riscoPerdas` real DEFAULT 0 NOT NULL,
	`manutencaoGlobal` real DEFAULT 0 NOT NULL,
	`created_at` text,
	`updated_at` text
);
--> statement-breakpoint
CREATE TABLE `pricing_simulations` (
	`id` text PRIMARY KEY NOT NULL,
	`leadId` text,
	`clientId` text,
	`companyId` text,
	`name` text,
	`data` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text,
	FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `professional_managers` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text DEFAULT 'individual',
	`companyId` text,
	`name` text NOT NULL,
	`document` text,
	`email` text,
	`phone` text,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `proposals` (
	`id` text PRIMARY KEY NOT NULL,
	`companyId` text,
	`leadId` text,
	`clientName` text,
	`status` text,
	`data` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text,
	FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`leadId`) REFERENCES `leads`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `provider_approvals` (
	`id` text PRIMARY KEY NOT NULL,
	`provider_service_id` text NOT NULL,
	`approved_by_user_id` text NOT NULL,
	`approved` integer NOT NULL,
	`justification` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`provider_service_id`) REFERENCES `provider_services`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`approved_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `provider_services` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`provider_id` text NOT NULL,
	`responsible_employee_id` text NOT NULL,
	`condominium_id` text NOT NULL,
	`reason_id` text NOT NULL,
	`service_type` text NOT NULL,
	`service_description` text,
	`start_time` text,
	`end_time` text,
	`cost_amount` real NOT NULL,
	`billing_amount` real NOT NULL,
	`charge_condominium` integer DEFAULT false NOT NULL,
	`travel_included` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'Pendente' NOT NULL,
	`notes` text,
	`created_by_user_id` text NOT NULL,
	`paid_by_user_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`provider_id`) REFERENCES `service_providers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`responsible_employee_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`condominium_id`) REFERENCES `condominiums`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reason_id`) REFERENCES `reasons`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`paid_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `reasons` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ride_adjustments` (
	`id` text PRIMARY KEY NOT NULL,
	`device_id` text NOT NULL,
	`type` text NOT NULL,
	`amount` real NOT NULL,
	`reason` text NOT NULL,
	`user_id` text NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `ride_credits` (
	`id` text PRIMARY KEY NOT NULL,
	`device_id` text NOT NULL,
	`amount` real NOT NULL,
	`payment_method` text NOT NULL,
	`receipt` text,
	`user_id` text NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `ride_reconciliations` (
	`id` text PRIMARY KEY NOT NULL,
	`device_id` text NOT NULL,
	`reported_balance` real NOT NULL,
	`user_id` text NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `rides` (
	`id` text PRIMARY KEY NOT NULL,
	`device_id` text NOT NULL,
	`requester_id` text NOT NULL,
	`passenger_id` text NOT NULL,
	`requester_name` text NOT NULL,
	`passenger_name` text NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`reason_id` text NOT NULL,
	`reason_name` text NOT NULL,
	`condominium_id` text NOT NULL,
	`cost_center_name` text NOT NULL,
	`amount` real NOT NULL,
	`user_id` text NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`requester_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`passenger_id`) REFERENCES `employees`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`reason_id`) REFERENCES `reasons`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`condominium_id`) REFERENCES `condominiums`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `service_providers` (
	`id` text PRIMARY KEY NOT NULL,
	`legal_name` text NOT NULL,
	`trade_name` text,
	`person_type` text NOT NULL,
	`document` text NOT NULL,
	`phone` text,
	`email` text,
	`main_service_type` text,
	`pix_key` text,
	`bank` text,
	`branch` text,
	`account` text,
	`beneficiary` text,
	`is_active` integer DEFAULT true NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `service_providers_document_unique` ON `service_providers` (`document`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` text PRIMARY KEY NOT NULL,
	`scope` text DEFAULT 'global',
	`data` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);