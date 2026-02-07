<?php

namespace App\Admin\Controllers;

use OpenAdmin\Admin\Controllers\AdminController;
use OpenAdmin\Admin\Form;
use OpenAdmin\Admin\Grid;
use OpenAdmin\Admin\Show;
use App\Models\Teller;
use App\Models\User;

class TellerController extends AdminController
{
    protected $title = 'Assign Users as Tellers';

    protected function grid()
    {
        $grid = new Grid(new Teller());

        $grid->column('id', 'User ID')->sortable();
        $grid->column('employee_id', 'Employee ID');
        $grid->column('user.name', 'Name');
        $grid->column('user.email', 'Email');
        $grid->column('is_active', 'Active')->bool();

        return $grid;
    }

    protected function detail($id)
    {
        $show = new Show(Teller::findOrFail($id));

        $show->field('id', 'User ID');
        $show->field('employee_id', 'Employee ID');
        $show->field('user.name', 'User Name');
        $show->field('user.email', 'User Email');
        $show->field('hire_date', 'Hire Date');
        $show->field('is_active', 'Active');

        return $show;
    }

protected function form()
{
    $form = new Form(new Teller());

    // 1. Logic for Dropdown Options
    if ($form->isCreating()) {
        // Only show users who aren't tellers yet
        $userOptions = User::whereDoesntHave('teller')->get()->pluck('name', 'id')->toArray();
    } else {
        // When editing, show the current user so it doesn't appear empty
        $userOptions = User::pluck('name', 'id')->toArray();
    }

    // 2. The User ID Selection
    $form->select('id', 'Select User')
        ->options($userOptions)
        ->required()
        ->rules(function ($form) {
            // This is the fix: 
            // If we are editing, we ignore the current ID in the unique check.
            if ($id = $form->model()->id) {
                return "required|unique:tellers,id,{$id},id";
            } else {
                return "required|unique:tellers,id";
            }
        }, [
            'unique' => 'This user is already assigned as a teller.'
        ]);
    
    // 3. Employee ID
    $form->text('employee_id', 'Employee ID')
        ->required()
        ->rules(function ($form) {
            $id = $form->model()->id;
            return "required|unique:tellers,employee_id,{$id},id";
        });
    
    $form->date('hire_date', 'Hire Date')
        ->required()
        ->default(date('Y-m-d'));
    
    $form->switch('is_active', 'Active')
        ->default(1);

    return $form;
}
}