class StepsController < ApplicationController
  before_action :set_step, only: :show

  def show
    @total_steps = 5
    @step = [[@step, 1].max, @total_steps].min
  end

  def final
  end

  private

  def set_step
    @step = params[:step].to_i
  end
end


