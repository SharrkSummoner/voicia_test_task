class PagesController < ApplicationController
	def home
		session[:utm_source] = params[:utm_source] if params[:utm_source].present?
		session[:utm_medium] = params[:utm_medium] if params[:utm_medium].present?
		session[:utm_campaign] = params[:utm_campaign] if params[:utm_campaign].present?
		session[:utm_term] = params[:utm_term] if params[:utm_term].present?
		session[:utm_content] = params[:utm_content] if params[:utm_content].present?
		render :home
	end
end
