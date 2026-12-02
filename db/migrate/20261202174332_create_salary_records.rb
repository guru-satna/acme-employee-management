class CreateSalaryRecords < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_records do |t|
      t.references :employee, null: false, foreign_key: true
      t.decimal :annual_salary
      t.string :currency
      t.date :effective_from
      t.date :effective_to

      t.timestamps
    end
  end
end
