export interface Department {
  id: number;
  name: string;
  description: string;
  created_at: string;
}

export interface Position {
  id: number;
  title: string;
  department_id: number;
  department_name: string;
  salary_min: number;
  salary_max: number;
}

export interface Employee {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string;
  hire_date: string;
  department_id: number;
  department_name: string;
  position_id: number;
  position_title: string;
  salary: number;
  status: string;
  address: string;
}

export interface Attendance {
  id: number;
  employee_id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  date: string;
  clock_in: string;
  clock_out: string;
  status: string;
  notes: string;
}

export interface Leave {
  id: number;
  employee_id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  approved_by: number;
  created_at: string;
}

export interface Payroll {
  id: number;
  employee_id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  period: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  payment_date: string;
  status: string;
}

export interface StockCategory {
  id: number;
  name: string;
  description: string;
}

export interface StockItem {
  id: number;
  code: string;
  name: string;
  description: string;
  category_id: number;
  category_name: string;
  quantity: number;
  unit: string;
  min_stock: number;
  unit_price: number;
  location: string;
}

export interface StockTransaction {
  id: number;
  item_id: number;
  item_code: string;
  item_name: string;
  type: 'in' | 'out';
  quantity: number;
  reference: string;
  notes: string;
  employee_id: number;
  transaction_date: string;
}

export interface DashboardData {
  totalEmployees: number;
  totalDepartments: number;
  totalStockItems: number;
  lowStockItems: number;
  pendingLeaves: number;
  todayPresent: number;
  recentTransactions: StockTransaction[];
  departmentStats: { name: string; employee_count: number }[];
}
