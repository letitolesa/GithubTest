<?php

namespace App\Admin\Controllers;

use OpenAdmin\Admin\Controllers\AdminController;
use OpenAdmin\Admin\Form;
use OpenAdmin\Admin\Grid;
use OpenAdmin\Admin\Show;
use App\Models\AccountType;

class AccountTypeController extends AdminController
{
    protected $title = 'Account Types';

    protected function grid()
    {
        $grid = new Grid(new AccountType());

        $grid->column('id', __('ID'))->sortable();
        $grid->column('type_name', __('Type Name'))->sortable()->filter('like');
        
        $grid->column('interest_rate', __('Interest Rate (%)'))
            ->display(function ($value) {
                return number_format($value, 2) . '%';
            })->sortable();
        
        $grid->column('minimum_balance', __('Minimum Balance'))
            ->display(function ($value) {
                return 'ETB ' . number_format($value, 2);
            })->sortable();
        
        $grid->column('withdrawal_limit', __('Withdrawal Limit'))
            ->display(function ($value) {
                return 'ETB ' . number_format($value, 2);
            })->sortable();
        
        $grid->column('high_value_threshold', __('High Value Threshold'))
            ->display(function ($value) {
                return 'ETB ' . number_format($value, 2);
            })->sortable();
        




        // QUICK FIX: Removed $actions->disableView() so you can see the detail page
        $grid->actions(function ($actions) {
            // View is now enabled by default
        });

        $grid->quickSearch('type_name');

        $grid->filter(function($filter) {
            $filter->disableIdFilter();
            $filter->like('type_name', __('Type Name'));
            $filter->between('interest_rate', __('Interest Rate'));
            $filter->equal('is_active', __('Active'))->radio([
                ''   => 'All',
                '1'  => 'Yes',
                '0'  => 'No',
            ]);
        });

        return $grid;
    }

    protected function detail($id)
    {
        $show = new Show(AccountType::findOrFail($id));

        $show->field('id', __('ID'));
        $show->field('type_name', __('Type Name'));
        $show->field('interest_rate', __('Interest Rate (%)'))
            ->as(function ($value) {
                return number_format($value, 2) . '%';
            });
            
        $show->field('minimum_balance', __('Minimum Balance'))
            ->as(function ($value) {
                return 'ETB ' . number_format($value, 2);
            });
            
        $show->field('withdrawal_limit', __('Withdrawal Limit'))
            ->as(function ($value) {
                return 'ETB ' . number_format($value, 2);
            });
            
        $show->field('withdrawal_fee_percentage', __('Withdrawal Fee (%)'))
            ->as(function ($value) {
                return number_format($value, 2) . '%';
            });
            
        $show->field('high_value_threshold', __('High Value Threshold'))
            ->as(function ($value) {
                return 'ETB ' . number_format($value, 2);
            });
            
        $show->field('is_active', __('Active'))
            ->using([1 => 'Yes', 0 => 'No']);
            
        $show->field('created_at', __('Created At'));
        $show->field('updated_at', __('Updated At'));

        // Logic to count related accounts if the relationship exists in the Model
        $show->field('accounts_count', __('Total Accounts'))
            ->as(function () {
                return $this->accounts ? $this->accounts()->count() : 0;
            });

        return $show;
    }

    protected function form()
    {
        $form = new Form(new AccountType());

        $form->text('type_name', __('Type Name'))
            ->required()
            ->rules('required|max:50');
        
        $form->decimal('interest_rate', __('Interest Rate (%)'))
            ->default(0.00)
            ->rules('required|numeric|min:0|max:100');
        
        // Changed symbol to ETB
        $form->currency('minimum_balance', __('Minimum Balance'))
            ->symbol('ETB')
            ->default(0.00)
            ->rules('required|numeric|min:0');
        
        $form->currency('withdrawal_limit', __('Withdrawal Limit'))
            ->symbol('ETB')
            ->default(0.00)
            ->rules('required|numeric|min:0');
        
        $form->decimal('withdrawal_fee_percentage', __('Withdrawal Fee (%)'))
            ->default(0.00)
            ->rules('required|numeric|min:0|max:100');
        
        $form->currency('high_value_threshold', __('High Value Threshold'))
            ->symbol('ETB')
            ->default(100000.00)
            ->rules('required|numeric|min:0');
        
        $form->switch('is_active', __('Active'))->default(1);

        return $form;
    }
}